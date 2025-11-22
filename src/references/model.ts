/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Rama Chandra. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { SymbolItemDragAndDrop, SymbolItemEditorHighlights, SymbolItemNavigation, SymbolTreeInput, SymbolTreeModel } from '../references-view';
import { asResourceUrl, del, getPreviewChunks, tail } from '../utils';

export class ReferencesTreeInput implements SymbolTreeInput<SymbolGroup | FileItem | ReferenceItem> {

	readonly contextValue: string;
	readonly title: string;
	results: [vscode.Location, vscode.Location[] | vscode.LocationLink[]][] = [];

	constructor(
		readonly location: vscode.Location,
		private readonly _command: string,
		private readonly _kind: 'references' | 'implementations' | 'typeDefinitions',
		private _result?: vscode.Location[] | vscode.LocationLink[]
	) {
		this.contextValue = _command;
		this.title = this._kind;
	}

	async resolve(): Promise<SymbolTreeModel<SymbolGroup | FileItem | ReferenceItem> | undefined> {

		const model = new ReferencesModel();

		if (this._result) {
			this.results.push([this.location, this._result]);
			this._result = undefined;
		}

		let found = false;
		for (const [location,] of this.results) {
			if (location.uri.toString() === this.location.uri.toString() && location.range.isEqual(this.location.range)) {
				found = true;
				break;
			}
		}

		if (!found) {
			const locations = await vscode.commands.executeCommand<vscode.Location[] | vscode.LocationLink[]>(this._command, this.location.uri, this.location.range.start) ?? [];
			this.results.push([this.location, locations]);
		}

		for (const [location, locations] of this.results) {
			await model.addLocations(location, locations);
		}


		if (model.items.length === 0) {
			return;
		}

		const provider = new ReferencesTreeDataProvider(model);
		return {
			provider,
			get message() { return model.message; },
			navigation: model,
			highlights: model,
			dnd: model,
			dispose(): void {
				provider.dispose();
			}
		};
	}

	with(location: vscode.Location): ReferencesTreeInput {
		return new ReferencesTreeInput(location, this._command, this._kind);
	}
}

export class ReferencesModel implements SymbolItemNavigation<SymbolGroup | FileItem | ReferenceItem>, SymbolItemEditorHighlights<SymbolGroup | FileItem | ReferenceItem>, SymbolItemDragAndDrop<SymbolGroup | FileItem | ReferenceItem> {

	private _onDidChange = new vscode.EventEmitter<SymbolGroup | FileItem | ReferenceItem | undefined>();
	readonly onDidChangeTreeData = this._onDidChange.event;

	readonly items: SymbolGroup[] = [];

	constructor() {
		//
	}

	async addLocations(location: vscode.Location, locations: vscode.Location[] | vscode.LocationLink[]) {

		const doc = await vscode.workspace.openTextDocument(location.uri);
		const range = doc.getWordRangeAtPosition(location.range.start);
		const symbol = range ? doc.getText(range) : '???';

		const group = new SymbolGroup(symbol, location, this);
		group.addLocations(locations);
		this.items.push(group);

		this._onDidChange.fire(undefined);
	}

	private static _compareUriIgnoreFragment(a: vscode.Uri, b: vscode.Uri): number {
		const aStr = a.with({ fragment: '' }).toString();
		const bStr = b.with({ fragment: '' }).toString();
		if (aStr < bStr) {
			return -1;
		} else if (aStr > bStr) {
			return 1;
		}
		return 0;
	}

	private static _compareLocations(a: vscode.Location | vscode.LocationLink, b: vscode.Location | vscode.LocationLink): number {
		const aUri = a instanceof vscode.Location ? a.uri : a.targetUri;
		const bUri = b instanceof vscode.Location ? b.uri : b.targetUri;
		if (aUri.toString() < bUri.toString()) {
			return -1;
		} else if (aUri.toString() > bUri.toString()) {
			return 1;
		}

		const aRange = a instanceof vscode.Location ? a.range : a.targetRange;
		const bRange = b instanceof vscode.Location ? b.range : b.targetRange;
		if (aRange.start.isBefore(bRange.start)) {
			return -1;
		} else if (aRange.start.isAfter(bRange.start)) {
			return 1;
		} else {
			return 0;
		}
	}

	// --- adapter

	get message() {
		if (this.items.length === 0) {
			return vscode.l10n.t('No results.');
		}
		const total = this.items.reduce((prev, cur) => prev + cur.total, 0);
		const files = this.items.reduce((prev, cur) => prev + cur.fileCount, 0);
		return vscode.l10n.t('{0} results in {1} files across {2} symbols', total, files, this.items.length);
	}

	location(item: SymbolGroup | FileItem | ReferenceItem): vscode.Location | undefined {
		if (item instanceof SymbolGroup) {
			return item.location;
		}
		if (item instanceof FileItem) {
			return item.references[0]?.location;
		}
		if (item instanceof ReferenceItem) {
			return item.location;
		}
		return undefined;
	}

	nearest(uri: vscode.Uri, position: vscode.Position): SymbolGroup | FileItem | ReferenceItem | undefined {
		return undefined; // not very important for this feature
	}

	private static _prefixLen(a: string, b: string): number {
		let pos = 0;
		while (pos < a.length && pos < b.length && a.charCodeAt(pos) === b.charCodeAt(pos)) {
			pos += 1;
		}
		return pos;
	}

	next(item: SymbolGroup | FileItem | ReferenceItem): SymbolGroup | FileItem | ReferenceItem {
		return item; // not very important for this feature
	}

	previous(item: SymbolGroup | FileItem | ReferenceItem): SymbolGroup | FileItem | ReferenceItem {
		return item; // not very important for this feature
	}

	getEditorHighlights(item: SymbolGroup | FileItem | ReferenceItem, uri: vscode.Uri): vscode.Range[] | undefined {
		if (item instanceof SymbolGroup) {
			return item.getEditorHighlights(uri);
		} else if (item instanceof FileItem) {
			return item.references.map(ref => ref.location.range);
		} else if (item instanceof ReferenceItem) {
			return [item.location.range];
		}
		return undefined;
	}

	remove(item: SymbolGroup | FileItem | ReferenceItem) {
		if (item instanceof SymbolGroup) {
			del(this.items, item);
			this._onDidChange.fire(undefined);
		} else if (item instanceof FileItem) {
			item.parent.remove(item);
		} else if (item instanceof ReferenceItem) {
			item.file.parent.remove(item);
		}
	}

	async asCopyText() {
		let result = '';
		for (const item of this.items) {
			result += `${await item.asCopyText()}\n`;
		}
		return result;
	}

	getDragUri(item: SymbolGroup | FileItem | ReferenceItem): vscode.Uri | undefined {
		if (item instanceof SymbolGroup) {
			return undefined;
		} else if (item instanceof FileItem) {
			return item.uri;
		} else {
			return asResourceUrl(item.file.uri, item.location.range);
		}
	}
}

export class SymbolGroup {

	readonly files: FileItem[] = [];

	constructor(
		readonly symbol: string,
		readonly location: vscode.Location,
		readonly model: ReferencesModel
	) { }


	get total() {
		return this.files.reduce((prev, cur) => prev + cur.references.length, 0);
	}

	get fileCount() {
		return this.files.length;
	}

	addLocations(locations: vscode.Location[] | vscode.LocationLink[]) {
		let last: FileItem | undefined;
		for (const item of locations.sort(ReferencesModel['_compareLocations'])) {
			const loc = item instanceof vscode.Location
				? item
				: new vscode.Location(item.targetUri, item.targetRange);

			if (!last || ReferencesModel['_compareUriIgnoreFragment'](last.uri, loc.uri) !== 0) {
				last = new FileItem(loc.uri.with({ fragment: '' }), [], this.model, this);
				this.files.push(last);
			}
			last.references.push(new ReferenceItem(loc, last));
		}
	}

	getEditorHighlights(uri: vscode.Uri): vscode.Range[] {
		const result: vscode.Range[] = [];
		for (const file of this.files) {
			if (file.uri.toString() === uri.toString()) {
				for (const ref of file.references) {
					result.push(ref.location.range);
				}
			}
		}
		return result;
	}

	remove(item: FileItem | ReferenceItem) {
		if (item instanceof FileItem) {
			del(this.files, item);
		} else if (item instanceof ReferenceItem) {
			del(item.file.references, item);
			if (item.file.references.length === 0) {
				del(this.files, item.file);
			}
		}
		this.model.remove(this);
	}

	async asCopyText() {
		let result = `${this.symbol}\n`;
		for (const file of this.files) {
			result += await file.asCopyText();
		}
		return result;
	}
}

class ReferencesTreeDataProvider implements vscode.TreeDataProvider<SymbolGroup | FileItem | ReferenceItem> {

	private readonly _listener: vscode.Disposable;
	private readonly _onDidChange = new vscode.EventEmitter<SymbolGroup | FileItem | ReferenceItem | undefined>();

	readonly onDidChangeTreeData = this._onDidChange.event;

	constructor(private readonly _model: ReferencesModel) {
		this._listener = _model.onDidChangeTreeData(e => this._onDidChange.fire(e));
	}

	dispose(): void {
		this._onDidChange.dispose();
		this._listener.dispose();
	}

	async getTreeItem(element: SymbolGroup | FileItem | ReferenceItem): Promise<vscode.TreeItem> {

		if (element instanceof SymbolGroup) {
			const result = new vscode.TreeItem(element.symbol);
			result.contextValue = 'symbol-group';
			result.collapsibleState = vscode.TreeItemCollapsibleState.Expanded;
			result.description = vscode.l10n.t('{0} results in {1} files', element.total, element.fileCount);
			return result;
		}

		if (element instanceof FileItem) {
			const result = new vscode.TreeItem(element.uri);
			result.contextValue = 'file-item';
			result.description = true;
			result.iconPath = vscode.ThemeIcon.File;
			result.collapsibleState = vscode.TreeItemCollapsibleState.Collapsed;
			return result;

		}

		if (element instanceof ReferenceItem) {
			const { range } = element.location;
			const doc = await element.getDocument(true);
			const { before, inside, after } = getPreviewChunks(doc, range);

			const label: vscode.TreeItemLabel = {
				label: before + inside + after,
				highlights: [[before.length, before.length + inside.length]]
			};

			const result = new vscode.TreeItem(label);
			result.collapsibleState = vscode.TreeItemCollapsibleState.None;
			result.contextValue = 'reference-item';
			result.command = {
				command: 'vscode.open',
				title: vscode.l10n.t('Open Reference'),
				arguments: [
					element.location.uri,
					{ selection: range.with({ end: range.start }) } satisfies vscode.TextDocumentShowOptions
				]
			};
			return result;
		}

		throw new Error('bad item');
	}

	getChildren(element?: SymbolGroup | FileItem | ReferenceItem): vscode.ProviderResult<(SymbolGroup | FileItem | ReferenceItem)[]> {
		if (element instanceof SymbolGroup) {
			return element.files;
		} else if (element instanceof FileItem) {
			return element.references;
		} else {
			return this._model.items;
		}
	}

	getParent(element: SymbolGroup | FileItem | ReferenceItem) {
		if (element instanceof SymbolGroup) {
			return undefined;
		} else if (element instanceof FileItem) {
			return element.parent;
		} else {
			return element.file;
		}
	}
}

export class FileItem {

	constructor(
		readonly uri: vscode.Uri,
		readonly references: Array<ReferenceItem>,
		readonly model: ReferencesModel,
		readonly parent: SymbolGroup
	) { }

	// --- adapter

	remove(): void {
		this.model.remove(this);
	}

	async asCopyText() {
		let result = `${vscode.workspace.asRelativePath(this.uri)}\n`;
		for (const ref of this.references) {
			result += `  ${await ref.asCopyText()}\n`;
		}
		return result;
	}
}

export class ReferenceItem {

	private _document: Thenable<vscode.TextDocument> | undefined;

	constructor(
		readonly location: vscode.Location,
		readonly file: FileItem,
	) { }

	async getDocument(warmUpNext?: boolean) {
		if (!this._document) {
			this._document = vscode.workspace.openTextDocument(this.location.uri);
		}
		if (warmUpNext) {
			// load next document once this document has been loaded
			const next = this.file.model.next(this.file);
			if (next instanceof FileItem && next !== this.file) {
				vscode.workspace.openTextDocument(next.uri);
			} else if (next instanceof ReferenceItem) {
				vscode.workspace.openTextDocument(next.location.uri);
			}
		}
		return this._document;
	}

	// --- adapter

	remove(): void {
		this.file.model.remove(this);
	}

	async asCopyText() {
		const doc = await this.getDocument();
		const chunks = getPreviewChunks(doc, this.location.range, 21, false);
		return `${this.location.range.start.line + 1}, ${this.location.range.start.character + 1}: ${chunks.before + chunks.inside + chunks.after}`;
	}
}
