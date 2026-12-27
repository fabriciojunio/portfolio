def limpar_saida(texto: str, dominios: frozenset[str] = frozenset({DOMINIO_DA_EMPRESA})) -> str:
    """Tira da resposta os canais que vazam dado sem o usuário clicar.

    Imagem em markdown é buscada pelo navegador assim que a resposta aparece, levando na URL o que o
    modelo pôs nela. Link para fora vira só o texto.
    """

    def manter_se_interno(link: re.Match[str]) -> str:
        host = urlsplit(link[2]).hostname or ""
        interno = any(host == d or host.endswith("." + d) for d in dominios)
        return link[0] if interno else link[1]

    sem_imagem = IMAGEM_MARKDOWN.sub("[imagem removida]", remover_invisiveis(texto))
    return LINK_MARKDOWN.sub(manter_se_interno, sem_imagem)


def remover_invisiveis(texto: str) -> str:
    """Tira o que a pessoa não vê. Instrução que ninguém consegue revisar não entra no contexto."""
    return INVISIVEIS.sub("", texto)
