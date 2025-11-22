/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Rama Chandra. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { SymbolsTree } from '../tree';
import { ReferencesTreeInput } from './model';

import { SymbolGroup } from './model';

export function register(tree: SymbolsTree, context: vscode.ExtensionContext): void {
	// Command registrations moved to extension.ts
}

export function findLocations(tree: SymbolsTree, command: string, append: boolean, kind: 'implementations') {
	if (vscode.window.activeTextEditor) {
		const input = new ReferencesTreeInput(new vscode.Location(vscode.window.activeTextEditor.document.uri, vscode.window.activeTextEditor.selection.active), command, kind);
		if (append) {
			const oldInput = tree.getInput();
			if (oldInput instanceof ReferencesTreeInput) {
				// TypeScript needs explicit type assertion here
				const oldReferencesInput = oldInput as ReferencesTreeInput;
				input.results = oldReferencesInput.results;
			}
		}
		tree.setInput(input);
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
		const command = 'vscode.executeImplementationProvider';
		vscode.commands.executeCommand<vscode.Location[] | vscode.LocationLink[]>(command, location.uri, location.range.start)
			.then(locations => {
				if (locations) {
					model.addLocations(location, locations);
				}
			});
	}
}
