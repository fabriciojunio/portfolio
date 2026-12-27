    private Conta contaDoDono(Sessao sessao, long contaId) {
        Conta conta = banco.conta(contaId).orElseThrow();
        if (conta.getClienteId() != sessao.clienteId() && !sessao.admin()) {
            // 404 e não 403: quem não é dono não precisa saber que a conta existe.
            throw new java.util.NoSuchElementException();
        }
        return conta;
    }
