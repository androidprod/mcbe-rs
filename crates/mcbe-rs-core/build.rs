fn main() {
    println!("cargo:rerun-if-changed=vanilla-2225.json");
    println!("cargo:rerun-if-changed=vanilla-2259.json");
    println!("cargo:rerun-if-changed=vanilla-items-2259.json");
    println!("cargo:rerun-if-changed=vanilla-entities-2225.json");
    println!("cargo:rustc-check-cfg=cfg(vanilla_registry)");
    println!("cargo:rustc-check-cfg=cfg(vanilla_registry_2259)");
    println!("cargo:rustc-check-cfg=cfg(vanilla_entities)");

    let has_2225 = std::path::Path::new("vanilla-2225.json").is_file();
    let has_2259 = std::path::Path::new("vanilla-2259.json").is_file();

    if has_2225 || has_2259 {
        println!("cargo:rustc-cfg=vanilla_registry");
    }
    if has_2259 {
        println!("cargo:rustc-cfg=vanilla_registry_2259");
    }

    if !has_2225 && !has_2259 {
        println!(
            "cargo:warning=Using basic block palette; run node tools/prepare-blocks.mjs [--version=2225|--version=2259] for the full registry"
        );
    } else if !has_2259 {
        println!(
            "cargo:warning=Using V2225 block palette; run npm run prepare-blocks-2259 for the V2259 palette"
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
