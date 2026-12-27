def selecionar_pele(
    recorte_bgr: np.ndarray, cor_do_rosto: np.ndarray | None = None
) -> np.ndarray:
    """Pixels parecidos com a cor predominante do recorte, em qualquer tom de pele.

    O recorte já vem de dentro do rosto, então não é preciso perguntar se a cor
    é "de pele". A faixa fixa de `mascara_pele` fazia essa pergunta e errava por
    tom e por luz: com metade da luz aceitava 0% dos dois tons mais escuros da
    escala Monk, e sob luz fria, 0% dos três mais claros. Aqui a referência é a
    mediana da própria pessoa, e o que sai é cabelo, sombra dura e reflexo.

    `cor_do_rosto` é a cor comum às regiões medidas. Quando a franja cobre metade
    da testa, a cor mais comum ali é a do cabelo, e é o resto do rosto que diz
    qual das duas é pele. Se só há diferença de luz, vale a cor do recorte.
    """
    tipica = cor_tipica(recorte_bgr)
    if tipica is None:
        return np.zeros(recorte_bgr.shape[:2], dtype=bool)
    if cor_do_rosto is not None and not (
        BRILHO_MINIMO * cor_do_rosto[0] < tipica[0] < BRILHO_MAXIMO * cor_do_rosto[0]
    ):
        tipica = cor_do_rosto

    # Em pele escura ou com pouca luz o ruído do sensor espalha mais a cor, e a
    # tolerância acompanha esse espalhamento.
    _, cor = _cor_e_brilho(_amostrar(recorte_bgr))
    desvio = np.abs(cor - tipica[1:]).max(axis=1)
    tolerancia = max(0.05, 4.0 * float(np.median(desvio)))

    azul, verde, vermelho = (canal.astype(np.float32) for canal in cv2.split(recorte_bgr))
    soma = azul + verde + vermelho
    dentro = (soma > BRILHO_MINIMO * tipica[0]) & (soma < BRILHO_MAXIMO * tipica[0])
    dentro &= recorte_bgr.max(axis=2) < SATURACAO
    # A comparação é multiplicada pela soma para não dividir pixel por pixel.
    for canal, proporcao in ((verde, tipica[1]), (vermelho, tipica[2])):
        dentro &= np.abs(canal - np.float32(proporcao) * soma) <= np.float32(tolerancia) * soma
    return dentro
