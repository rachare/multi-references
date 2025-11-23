/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Rama Chandra. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { SymbolsTree } from '../tree';
import { ContextKey } from '../utils';
import { CallItem, CallsDirection, CallsTreeInput } from './model';

// Export direction instance and types for external access
export let direction: RichCallsDirection;
export { CallItem, CallsDirection };

export function register(tree: SymbolsTree, context: vscode.ExtensionContext): void {
	// Initialize direction instance
	direction = new RichCallsDirection(context.workspaceState, CallsDirection.Incoming);
	// Command registrations moved to extension.ts
}

export function showCallHierarchy(tree: SymbolsTree, direction: RichCallsDirection, append: boolean) {
	if (vscode.window.activeTextEditor) {
		const input = new CallsTreeInput(new vscode.Location(vscode.window.activeTextEditor.document.uri, vscode.window.activeTextEditor.selection.active), direction.value);
		if (append) {
			const oldInput = tree.getInput();
			if (oldInput instanceof CallsTreeInput) {
				input.results.push(...oldInput.results);
			}
		}
		tree.setInput(input);
	}
}

export function setCallsDirection(tree: SymbolsTree, direction: RichCallsDirection, value: CallsDirection, anchor: CallItem | unknown) {
	direction.value = value;

	let newInput: CallsTreeInput | undefined;
	const oldInput = tree.getInput();
	if (anchor instanceof CallItem) {
		newInput = new CallsTreeInput(new vscode.Location(anchor.item.uri, anchor.item.selectionRange.start), direction.value);
	} else if (oldInput instanceof CallsTreeInput) {
		newInput = new CallsTreeInput(oldInput.location, direction.value);
	}
	if (newInput) {
		tree.setInput(newInput);
	}
}

export function removeCallItem(item: CallItem | unknown): void {
	if (item instanceof CallItem) {
		item.remove();
	}
}

export function copyHierarchyPath(item: CallItem | unknown): void {
	if (item instanceof CallItem) {
		const path = item.getHierarchyPath();
		vscode.env.clipboard.writeText(path);
		vscode.window.showInformationMessage(`Copied hierarchy path to clipboard: ${item.item.name}`);
	}
}

class RichCallsDirection {

	private static _key = 'multi-references-view.callHierarchyMode';

	private _ctxMode = new ContextKey<'showIncoming' | 'showOutgoing'>('multi-references-view.callHierarchyMode');

	constructor(
		private _mem: vscode.Memento,
		private _value: CallsDirection = CallsDirection.Outgoing,
	) {
		const raw = _mem.get<number>(RichCallsDirection._key);
		if (typeof raw === 'number' && raw >= 0 && raw <= 1) {
			this.value = raw;
		} else {
			this.value = _value;
		}
	}

	get value() {
		return this._value;
	}

	set value(value: CallsDirection) {
		this._value = value;
		this._ctxMode.set(this._value === CallsDirection.Incoming ? 'showIncoming' : 'showOutgoing');
		this._mem.update(RichCallsDirection._key, value);
	}
}
