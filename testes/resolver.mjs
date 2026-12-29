const raiz = new URL("../src/", import.meta.url);

export async function resolve(specifier, context, nextResolve) {
  // "@/" aponta para src/, como no tsconfig.json.
  const destino = specifier.startsWith("@/") ? new URL(specifier.slice(2), raiz).href : specifier;
  const local = destino !== specifier || specifier.startsWith("./") || specifier.startsWith("../");
  try {
    return await nextResolve(destino, context);
  } catch (erro) {
    if (local && !destino.endsWith(".ts") && !destino.endsWith(".js")) {
      return nextResolve(`${destino}.ts`, context);
    }
    throw erro;
  }
}
