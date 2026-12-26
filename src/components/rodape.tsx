export function Rodape() {
  return (
    <footer className="mt-auto border-t border-border/80">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground">
        <p>
          Números de fontes oficiais: Ministério da Saúde, IBGE e Tesouro Nacional. Cada taxa pode ser
          refeita com os arquivos e o script deste projeto.
        </p>
        <p>Mortalidade infantil municipal usa registros do SIM e do Sinasc, sem a correção de sub-registro da Ripsa.</p>
      </div>
    </footer>
  );
}
