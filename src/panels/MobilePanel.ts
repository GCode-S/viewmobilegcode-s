import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";

export class MobilePanel {
  public static currentPanel: MobilePanel | undefined;
  private readonly panel: vscode.WebviewPanel;
  private readonly extensionPath: string;

  private constructor(panel: vscode.WebviewPanel, extensionPath: string) {
    this.panel = panel;
    this.extensionPath = extensionPath;

    this.panel.webview.html = this.getHtmlContent();

    this.panel.webview.onDidReceiveMessage(async (message) => {
      if (message?.type !== "openDeviceBrowser" || !message?.url) {
        return;
      }

      try {
        await vscode.commands.executeCommand("simpleBrowser.show", message.url);
      } catch {
        await vscode.env.openExternal(vscode.Uri.parse(message.url));
      }
    });

    this.panel.onDidDispose(() => {
      MobilePanel.currentPanel = undefined;
    });
  }

  public static createOrShow(extensionPath: string) {
    const column = vscode.ViewColumn.Beside;

    if (MobilePanel.currentPanel) {
      MobilePanel.currentPanel.panel.reveal(column);
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      "mobilePreview",
      "Mobile Preview",
      column,
      {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.file(path.join(extensionPath, "src", "webview"))
        ]
      }
    );

    panel.iconPath = vscode.Uri.file(path.join(extensionPath, "media", "icon.png"));

    MobilePanel.currentPanel = new MobilePanel(panel, extensionPath);
  }

  private getHtmlContent(): string {
  const webview = this.panel.webview;

  const htmlPath = path.join(this.extensionPath, "src", "webview", "index.html");
  let html = fs.readFileSync(htmlPath, "utf8");

  const styleUri = webview.asWebviewUri(
    vscode.Uri.file(path.join(this.extensionPath, "src", "webview", "style.css"))
  );

  const scriptUri = webview.asWebviewUri(
    vscode.Uri.file(path.join(this.extensionPath, "src", "webview", "script.js"))
  );

  html = html.replace("style.css", styleUri.toString());
  html = html.replace("script.js", scriptUri.toString());

  return html;
}

}
