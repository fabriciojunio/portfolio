@dataclass(frozen=True, slots=True)
class AssinaturaDaCorrecao:
    removidos: frozenset[Ngrama]
    adicionados: frozenset[Ngrama]

    @classmethod
    def de(
        cls, tokens_vulneravel: Sequence[str], tokens_corrigido: Sequence[str], n: int
    ) -> "AssinaturaDaCorrecao":
        antes = ngramas(tokens_vulneravel, n)
        depois = ngramas(tokens_corrigido, n)
        return cls(removidos=antes - depois, adicionados=depois - antes)

    def falha_presente(self, candidato: frozenset[Ngrama]) -> float:
        """Quanto do que a correção removeu ainda está no candidato."""
        return cobertura(self.removidos, candidato)

    def correcao_presente(self, candidato: frozenset[Ngrama]) -> float:
        """Quanto do que a correção acrescentou já está no candidato."""
        return cobertura(self.adicionados, candidato)
