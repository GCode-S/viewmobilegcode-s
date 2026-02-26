import * as vscode from "vscode";
import { MobilePanel } from "./panels/MobilePanel";

export function activate(context: vscode.ExtensionContext) {

  const disposable = vscode.commands.registerCommand(
    "mobilePreview.open",
    () => {
      MobilePanel.createOrShow(context.extensionPath);
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {}
