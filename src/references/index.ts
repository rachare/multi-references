/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Rama Chandra. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { SymbolsTree } from '../tree';
import { FileItem, ReferenceItem, ReferencesModel, ReferencesTreeInput, SymbolGroup } from './model';

export function register(tree: SymbolsTree, context: vscode.ExtensionContext): void {
	// Command registrations moved to extension.ts
}

export function findLocations(tree: SymbolsTree, command: string, append: boolean, kind: 'references' | 'implementations' | 'typeDefinitions') {
	if (vscode.window.activeTextEditor) {
		const input = new ReferencesTreeInput(new vscode.Location(vscode.window.activeTextEditor.document.uri, vscode.window.activeTextEditor.selection.active), command, kind);
		if (append) {
			const oldInput = tree.getInput();
			if (oldInput instanceof ReferencesTreeInput) {
				input.results = oldInput.results;
			}
		}
		tree.setInput(input);
	}
}

export const copyAllCommand = async (item: ReferenceItem | FileItem | unknown) => {
	if (item instanceof ReferenceItem) {
		copyCommand(item.file.model);
	} else if (item instanceof FileItem) {
		copyCommand(item.model);
	}
};

export function removeReferenceItem(item: FileItem | ReferenceItem | unknown) {
	if (item instanceof FileItem) {
		item.remove();
	} else if (item instanceof ReferenceItem) {
		item.remove();
	}
}

export function removeSymbolGroup(item: unknown) {
	if (item instanceof SymbolGroup) {
		item.model.remove(item);
	}
}

export function refreshSymbolGroup(item: unknown) {
	if (item instanceof SymbolGroup) {
		const model = item.model;
		const location = item.location;
		model.remove(item);
		const command = 'vscode.executeReferenceProvider';
		vscode.commands.executeCommand<vscode.Location[] | vscode.LocationLink[]>(command, location.uri, location.range.start)
			.then(locations => {
				if (locations) {
					model.addLocations(location, locations);
				}
			});
	}
}


export async function copyCommand(item: ReferencesModel | ReferenceItem | FileItem | unknown) {
	let val: string | undefined;
	if (item instanceof ReferencesModel) {
		val = await item.asCopyText();
	} else if (item instanceof ReferenceItem) {
		val = await item.asCopyText();
	} else if (item instanceof FileItem) {
		val = await item.asCopyText();
	}
	if (val) {
		await vscode.env.clipboard.writeText(val);
	}
}

export async function copyPathCommand(item: FileItem | unknown) {
	if (item instanceof FileItem) {
		if (item.uri.scheme === 'file') {
			vscode.env.clipboard.writeText(item.uri.fsPath);
		} else {
			vscode.env.clipboard.writeText(item.uri.toString(true));
		}
	}
}
