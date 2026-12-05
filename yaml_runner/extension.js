const vscode = require('vscode');

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('yamlRunner.run', async (uri) => {
      uri = uri || vscode.window.activeTextEditor?.document.uri;
      if (!uri) return;

      const commands = vscode.workspace.getConfiguration('yamlRunner', uri).get('commands') || {};
      const names = Object.keys(commands);
      if (names.length === 0) return vscode.window.showWarningMessage('Keine yamlRunner.commands konfiguriert.');

      const name = names.length === 1 ? names[0] : await vscode.window.showQuickPick(names);
      if (!name) return;

      const folder = vscode.workspace.getWorkspaceFolder(uri)?.uri.fsPath ?? '';
      const cmd = commands[name]
        .replaceAll('${file}', uri.fsPath)
        .replaceAll('${workspaceFolder}', folder);

      const term = vscode.window.terminals.find(t => t.name === 'YAML Runner')
        ?? vscode.window.createTerminal({ name: 'YAML Runner', cwd: folder || undefined });
      term.show();
      term.sendText(cmd);
    })
  );
}

module.exports = { activate };
