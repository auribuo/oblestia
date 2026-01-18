import { App, PluginSettingTab, Setting } from "obsidian";
import Oblestia from "./main";
import path from "path";
import process from "process";

export function resolveHome(filepath: string) {
	if (filepath[0] === "~") {
		return path.join(process.env.HOME ?? "", filepath.slice(1));
	}
	return filepath;
}

export interface OblestiaSettings {
	caelestiaPath: string;
	themeName: string;
}

export const DEFAULT_SETTINGS: OblestiaSettings = {
	caelestiaPath: "~/.local/state/caelestia",
	themeName: "Caelestia-Dynamic",
};

export class OblestiaSettingsPath extends PluginSettingTab {
	plugin: Oblestia;

	constructor(app: App, plugin: Oblestia) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName("Caelestia Path")
			.setDesc("Path to the caelestia state directory")
			.addText((text) =>
				text
					.setPlaceholder("Enter path")
					.setValue(this.plugin.settings.caelestiaPath)
					.onChange(async (value) => {
						this.plugin.settings.caelestiaPath = resolveHome(value);
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Theme Name")
			.setDesc("The theme to update/set")
			.addText((text) =>
				text
					.setPlaceholder("Enter name")
					.setValue(this.plugin.settings.themeName)
					.onChange(async (value) => {
						this.plugin.settings.themeName = value;
						await this.plugin.saveSettings();
					}),
			);
	}
}
