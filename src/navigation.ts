/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Rama Chandra. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { SymbolItemNavigation } from './references-view';
import { SymbolsTree } from './tree';
import { ContextKey } from './utils';

export class Navigation {

	private readonly _disposables: vscode.Disposable[] = [];
	private readonly _ctxCanNavigate = new ContextKey<boolean>('multi-references-view.canNavigate');
	private _trees: SymbolsTree[];
	private _delegate?: SymbolItemNavigation<unknown>;

	constructor(trees: SymbolsTree[]) {
		this._trees = trees;
	}

	dispose(): void {
		vscode.Disposable.from(...this._disposables).dispose();
	}

	private getActiveTree(): SymbolsTree | undefined {
		for (const tree of this._trees) {
			if (tree.isActive) {
				return tree;
			}
		}
		return undefined;
	}

	update(delegate: SymbolItemNavigation<unknown> | undefined) {
		this._delegate = delegate;
		this._ctxCanNavigate.set(Boolean(this._delegate));
	}

	private _anchor(): undefined | unknown {
		const tree = this.getActiveTree();
		if (!tree || !this._delegate) {
			return undefined;
		}
		const [sel] = tree.view.selection;
		if (sel) {
			return sel;
		}
		if (!vscode.window.activeTextEditor) {
			return undefined;
		}
		return this._delegate.nearest(vscode.window.activeTextEditor.document.uri, vscode.window.activeTextEditor.selection.active);
	}

	private _open(loc: vscode.Location, preserveFocus: boolean) {
		vscode.commands.executeCommand('vscode.open', loc.uri, {
			selection: new vscode.Selection(loc.range.start, loc.range.start),
			preserveFocus
		});
	}

	previous(preserveFocus: boolean): void {
		const tree = this.getActiveTree();
		if (!tree || !this._delegate) {
			return;
		}
		const item = this._anchor();
		if (!item) {
			return;
		}
		const newItem = this._delegate.previous(item);
		const newLocation = this._delegate.location(newItem);
		if (newLocation) {
			tree.view.reveal(newItem, { select: true, focus: true });
			this._open(newLocation, preserveFocus);
		}
	}

	next(preserveFocus: boolean): void {
		const tree = this.getActiveTree();
		if (!tree || !this._delegate) {
			return;
		}
		const item = this._anchor();
		if (!item) {
			return;
		}
		const newItem = this._delegate.next(item);
		const newLocation = this._delegate.location(newItem);
		if (newLocation) {
			tree.view.reveal(newItem, { select: true, focus: true });
			this._open(newLocation, preserveFocus);
		}
	}

	clear(): void {
		const tree = this.getActiveTree();
		if (tree) {
			tree.clearInput();
		}
	}
}
