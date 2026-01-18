import { FileSystemAdapter, Notice, Plugin, Vault } from "obsidian";
import {
	DEFAULT_SETTINGS,
	OblestiaSettings,
	OblestiaSettingsPath,
	resolveHome,
} from "./settings";
import { copyFileSync, existsSync, FSWatcher, watch } from "fs";
import { join } from "path";

export default class Oblestia extends Plugin {
	settings: OblestiaSettings;
	fileWatcher: FSWatcher | undefined;
	isUpdating: boolean = false;

	async onload() {
		await this.loadSettings();
		this.addSettingTab(new OblestiaSettingsPath(this.app, this));

		new Notice("Starting caelestia watch: " + this.settings.caelestiaPath);
		const schemeFile = resolveHome(
			join(this.settings.caelestiaPath, "scheme.json"),
		);
		if (!existsSync(schemeFile)) {
			new Notice("Scheme file not found!" + schemeFile);
			return;
		}
		this.fileWatcher = watch(
			schemeFile,
			{ persistent: false },
			async (eventType) => {
				if (eventType === "change") {
					if (!this.isUpdating) {
						await this.reloadTheme();
					}
				}
			},
		);
		await this.reloadTheme();
	}

	async reloadTheme() {
		try {
			this.isUpdating = true;
			const themeFile = resolveHome(
				join(this.settings.caelestiaPath, "theme", "oblestia.css"),
			);
			if (!existsSync(themeFile)) {
				new Notice("Failed to read theme file: " + themeFile);
				return;
			}
			const adapter = this.app.vault.adapter;
			if (!(adapter instanceof FileSystemAdapter)) {
				new Notice("kasjfhdsadkjfghk");
				return;
			}
			const themeFolder = join(
				adapter.getBasePath(),
				this.app.vault.configDir,
				"themes",
				this.settings.themeName,
			);
			const themeCss = join(themeFolder, "theme.css");
			if (!existsSync(themeCss)) {
				new Notice("Failed to find theme file: " + themeCss);
				return;
			}
			await new Promise((resolve) => setTimeout(resolve, 500));
			copyFileSync(themeFile, themeCss);
			new Notice("Theme " + this.settings.themeName + " reloaded");
			this.app.workspace.trigger("css-change");
		} catch (e) {
			new Notice("Error: " + e);
		} finally {
			this.isUpdating = false;
		}
	}

	onunload() {
		this.fileWatcher?.close();
		this.fileWatcher = undefined;
	}

	async loadSettings() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<OblestiaSettings>,
		);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
