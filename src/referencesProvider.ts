import * as vscode from 'vscode';
import * as path from 'path';

export class ReferencesProvider implements vscode.TreeDataProvider<vscode.TreeItem> {

    private _onDidChangeTreeData: vscode.EventEmitter<vscode.TreeItem | undefined> = new vscode.EventEmitter<vscode.TreeItem | undefined>();
    readonly onDidChangeTreeData: vscode.Event<vscode.TreeItem | undefined> = this._onDidChangeTreeData.event;

    private _references: Map<string, vscode.Location[]> = new Map();

    getTreeItem(element: vscode.TreeItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: vscode.TreeItem): Thenable<vscode.TreeItem[]> {
        if (!element) {
            // Root level: show symbol names
            const symbols = Array.from(this._references.keys());
            return Promise.resolve(symbols.map(symbol => new vscode.TreeItem(symbol, vscode.TreeItemCollapsibleState.Collapsed)));
        }

        if (element.collapsibleState === vscode.TreeItemCollapsibleState.Collapsed) {
            // Child level: show locations
            const locations = this._references.get(element.label as string)!;
            return Promise.resolve(locations.map(loc => {
                const item = new vscode.TreeItem(
                    `${path.basename(loc.uri.fsPath)}:${loc.range.start.line + 1}`,
                    vscode.TreeItemCollapsibleState.None
                );
                item.command = {
                    command: 'vscode.open',
                    title: 'Open File',
                    arguments: [loc.uri, { selection: loc.range }]
                };
                item.tooltip = `${loc.uri.fsPath}`;
                return item;
            }));
        }

        return Promise.resolve([]);
    }

    async addReferences(location: vscode.Location, locations: vscode.Location[]) {
        const doc = await vscode.workspace.openTextDocument(location.uri);
        const range = doc.getWordRangeAtPosition(location.range.start);
        const symbol = range ? doc.getText(range) : '???';

        if (this._references.has(symbol)) {
            const existing = this._references.get(symbol)!;
            this._references.set(symbol, [...existing, ...locations]);
        } else {
            this._references.set(symbol, locations);
        }
        this._onDidChangeTreeData.fire(undefined);
    }



    clear() {
        this._references.clear();
        this._onDidChangeTreeData.fire(undefined);
    }
}
