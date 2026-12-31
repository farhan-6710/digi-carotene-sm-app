// No console window next to the app on Windows
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{webview::NewWindowResponse, AppHandle, Manager, Url, WebviewWindowBuilder};
use tauri_plugin_opener::OpenerExt;

// True for a link that belongs into the browser, the email app or the phone app, not into this window
fn is_outside_link(url: &Url) -> bool {
    match url.scheme() {
        "mailto" | "tel" => true,
        "http" | "https" => !matches!(url.host_str(), Some("localhost" | "tauri.localhost")),
        _ => false,
    }
}

// Where the files on tasks are. The csp in tauri.conf.json allows the same address
const STORAGE_HOST: &str = "zobqjcjljathvastszep.supabase.co";

// True for the preview of a file, which macOS asks about like a link. A download has "download" in its address
fn is_file_preview(url: &Url) -> bool {
    url.scheme() == "https"
        && url.host_str() == Some(STORAGE_HOST)
        && !url.query_pairs().any(|(name, _)| name == "download")
}

// Opens the link in the app that the computer uses for it
fn open_outside(app: &AppHandle, url: &Url) {
    if let Err(error) = app.opener().open_url(url.as_str(), None::<&str>) {
        eprintln!("Could not open a link: {error}");
    }
}

// Brings the window to the front
fn show_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

fn main() {
    tauri::Builder::default()
        // Must come first
        .plugin(tauri_plugin_single_instance::init(|app, _args, _folder| show_window(app)))
        .plugin(tauri_plugin_deep_link::init())
        // on_new_window below opens the links, so the plugin does not have to
        .plugin(tauri_plugin_opener::Builder::new().open_js_links_on_click(false).build())
        .setup(|app| {
            let links_app = app.handle().clone();
            let new_window_app = app.handle().clone();

            WebviewWindowBuilder::from_config(app.handle(), &app.config().app.windows[0])?
                .on_navigation(move |url| {
                    let is_outside = is_outside_link(url) && !is_file_preview(url);
                    if is_outside {
                        open_outside(&links_app, url);
                    }
                    !is_outside
                })
                .on_new_window(move |url, _features| {
                    if is_outside_link(&url) {
                        open_outside(&new_window_app, &url);
                    }
                    NewWindowResponse::Deny
                })
                // Without this, macOS drops every download. Files go to the Downloads folder
                .on_download(|_webview, _event| true)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("the desktop app could not start");
}
