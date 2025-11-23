 /*  Copyright (c) Rama Chandra. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import * as calls from './calls';
import * as references from './references';
import * as implementations from './implementations';
import { SymbolTree, SymbolTreeInput } from './references-view';
import { SymbolsTree } from './tree';
import * as types from './types';

import { Navigation } from './navigation';

export function activate(context: vscode.ExtensionContext) {

	const trees = [
		new SymbolsTree('multi-references.references.tree'),
		new SymbolsTree('multi-references.implementations.tree'),
		new SymbolsTree('multi-references.calls.tree')
	];

	// Initialize modules with their trees
	references.register(trees[0], context);
	implementations.register(trees[1], context);
	calls.register(trees[2], context);

	// Initialize navigation for all trees
	const navigation = new Navigation(trees);
	context.subscriptions.push(navigation);
	trees.forEach(tree => {
		navigation.update(tree.getNavigationDelegate());
		context.subscriptions.push(tree);
	});

	// Register all commands in one place to prevent duplicates
	context.subscriptions.push(
		// References commands
		vscode.commands.registerCommand('multi-references-view.findReferences', () => references.findLocations(trees[0], 'vscode.executeReferenceProvider', false, 'references')),
		vscode.commands.registerCommand('multi-references-view.findReferencesAppend', () => references.findLocations(trees[0], 'vscode.executeReferenceProvider', true, 'references')),
		
		// Implementations commands
		vscode.commands.registerCommand('multi-references-view.findImplementations', () => implementations.findLocations(trees[1], 'vscode.executeImplementationProvider', false, 'implementations')),
		vscode.commands.registerCommand('multi-references-view.findImplementationsAppend', () => implementations.findLocations(trees[1], 'vscode.executeImplementationProvider', true, 'implementations')),
		
		// Type Definitions commands
		vscode.commands.registerCommand('multi-references-view.findTypeDefinitions', () => references.findLocations(trees[0], 'vscode.executeTypeDefinitionProvider', false, 'typeDefinitions')),
		vscode.commands.registerCommand('multi-references-view.findTypeDefinitionsAppend', () => references.findLocations(trees[0], 'vscode.executeTypeDefinitionProvider', true, 'typeDefinitions')),
		
		// Call Hierarchy commands
		vscode.commands.registerCommand('multi-references-view.showCallHierarchy', () => calls.showCallHierarchy(trees[2], calls.direction, false)),
		vscode.commands.registerCommand('multi-references-view.showCallHierarchyAppend', () => calls.showCallHierarchy(trees[2], calls.direction, true)),
		vscode.commands.registerCommand('multi-references-view.showOutgoingCalls', (item: calls.CallItem | unknown) => calls.setCallsDirection(trees[2], calls.direction, calls.CallsDirection.Outgoing, item)),
		vscode.commands.registerCommand('multi-references-view.showIncomingCalls', (item: calls.CallItem | unknown) => calls.setCallsDirection(trees[2], calls.direction, calls.CallsDirection.Incoming, item)),
		
		// Legacy command
		vscode.commands.registerCommand('multi-references-view.find', (...args: any[]) => vscode.commands.executeCommand('multi-references-view.findReferences', ...args)),
		
		// Clear commands - one for each view
		vscode.commands.registerCommand('multi-references-view.clear', () => {
			// Legacy command - clears the active tree
			const activeTree = trees.find(t => t.isActive);
			if (activeTree) {
				activeTree.clearInput();
			}
		}),
		vscode.commands.registerCommand('multi-references-view.clearReferences', () => {
			trees[0].clearInput();
		}),
		vscode.commands.registerCommand('multi-references-view.clearImplementations', () => {
			trees[1].clearInput();
		}),
		vscode.commands.registerCommand('multi-references-view.clearCalls', () => {
			trees[2].clearInput();
		}),
		vscode.commands.registerCommand('multi-references-view.removeReferenceItem', references.removeReferenceItem),
		vscode.commands.registerCommand('multi-references-view.removeCallItem', calls.removeCallItem),
		vscode.commands.registerCommand('multi-references-view.copyHierarchyPath', calls.copyHierarchyPath),
		vscode.commands.registerCommand('multi-references-view.copy', references.copyCommand),
		vscode.commands.registerCommand('multi-references-view.copyAll', references.copyAllCommand),
		vscode.commands.registerCommand('multi-references-view.copyPath', references.copyPathCommand),
		vscode.commands.registerCommand('multi-references-view.removeSymbolGroup', (item) => {
			const activeTree = trees.find(t => t.isActive);
			if (!activeTree) return;
			
			if (activeTree.viewId.includes('references')) {
				references.removeSymbolGroup(item);
			} else if (activeTree.viewId.includes('implementations')) {
				implementations.removeSymbolGroup(item);
			} else if (activeTree.viewId.includes('calls')) {
				calls.removeCallItem(item);
			}
		}),
		vscode.commands.registerCommand('multi-references-view.refresh', (item) => {
			const activeTree = trees.find(t => t.isActive);
			if (!activeTree) return;
			
			if (activeTree.viewId.includes('references')) {
				references.refreshSymbolGroup(item);
			} else if (activeTree.viewId.includes('implementations')) {
				implementations.refreshSymbolGroup(item);
			} else if (activeTree.viewId.includes('calls')) {
				// Call hierarchy refresh would need implementation
				calls.showCallHierarchy(activeTree, calls.direction, false);
			}
		}),
		
		// History commands
		vscode.commands.registerCommand('multi-references-view.clearHistory', () => {
			for (const tree of trees) {
				if (tree.isActive) {
					tree.clearInput();
					break;
				}
			}
		}),
		vscode.commands.registerCommand('multi-references-view.refind', (item) => {
			for (const tree of trees) {
				if (tree.isActive) {
					const history = (tree as any)._history;
					if (history && item instanceof (history as any).HistoryItem) {
						history.reRunHistoryItem(item);
					}
					break;
				}
			}
		}),
		vscode.commands.registerCommand('_multi-references-view.showHistoryItem', (item) => {
			// Find which tree this history item belongs to
			for (const tree of trees) {
				const history = (tree as any)._history;
				if (history) {
					// Check if this item belongs to this tree's history
					const items = history._inputs;
					if (items) {
						for (const [key, historyItem] of items.entries()) {
							if (historyItem === item) {
								tree.setInput(item.input);
								return;
							}
						}
					}
				}
			}
		})
	);
}
