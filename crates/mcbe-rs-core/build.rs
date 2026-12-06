fn main() {
    println!("cargo:rerun-if-changed=vanilla-2225.json");
    println!("cargo:rerun-if-changed=vanilla-entities-2225.json");
    println!("cargo:rustc-check-cfg=cfg(vanilla_registry)");
    println!("cargo:rustc-check-cfg=cfg(vanilla_entities)");
    if std::path::Path::new("vanilla-2225.json").is_file() {
        println!("cargo:rustc-cfg=vanilla_registry");
    } else {
        println!(
            "cargo:warning=Using basic block palette; run node tools/prepare-blocks.mjs for the full V2225 registry"
        );
    }
    if std::path::Path::new("vanilla-entities-2225.json").is_file() {
        println!("cargo:rustc-cfg=vanilla_entities");
    } else {
        println!(
            "cargo:warning=Using fallback entity hitboxes; run node tools/prepare-entities.mjs for the full V2225 entity table"
        );
    }
}
