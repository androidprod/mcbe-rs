fn main() {
    println!("cargo:rerun-if-changed=vanilla-2225.json");
    println!("cargo:rustc-check-cfg=cfg(vanilla_registry)");
    if std::path::Path::new("vanilla-2225.json").is_file() {
        println!("cargo:rustc-cfg=vanilla_registry");
    } else {
        println!(
            "cargo:warning=Using basic block palette; run node tools/prepare-blocks.mjs for the full V2225 registry"
        );
    }
}
