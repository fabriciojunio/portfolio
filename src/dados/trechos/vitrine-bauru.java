    @Transactional
    public void aprovar(UUID empreendedorId, UUID moderador) {
        var empreendedor = carregar(empreendedorId);
        var dono = donoDe(empreendedor);
        var agora = relogio.instant();

        empreendedor.aprovar(moderador, agora);

        outbox.gravar(Topicos.EMPREENDEDORES, new CadastroAprovado(
                UUID.randomUUID(), Correlacao.atual(), agora,
                empreendedor.id(), moderador, empreendedor.nomeDoNegocio(),
                dono.email(), dono.nome()));

        auditor.registrar(moderador, "cadastro_aprovado", "empreendedor", empreendedor.id(),
                empreendedor.nomeDoNegocio());
    }
