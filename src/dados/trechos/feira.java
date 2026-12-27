    @Transactional
    public Pedido executar(UUID pedidoId, String clienteId) {
        var pedido = pedidos.porId(pedidoId)
                .orElseThrow(() -> new NoSuchElementException("pedido nao encontrado"));

        if (!pedido.clienteId().equals(clienteId)) {
            // Mesma resposta de "nao existe". Dizer "existe, mas nao e seu"
            // permite descobrir quais ids existem.
            throw new NoSuchElementException("pedido nao encontrado");
        }

        var decisao = pedido.cancelarAPedidoDoCliente(relogio.instant());
        if (!decisao.mudouDeEstado()) {
            throw new CancelamentoNaoPermitido(pedido.status().name());
        }

        pedidos.salvar(pedido);
        for (Evento evento : decisao.eventosASeguir()) {
            saida.gravar(Topicos.PEDIDOS, evento);
        }
        return pedido;
    }
