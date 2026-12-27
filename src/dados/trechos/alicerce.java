    @Override
    public InetAddress[] resolve(String host) throws UnknownHostException {
        InetAddress[] enderecos = sistema.resolve(host);
        // Basta um endereço interno na resposta para recusar: com vários
        // registros, o cliente pode conectar em qualquer um deles.
        for (InetAddress endereco : enderecos) {
            if (interno(endereco) && !politica.liberada(endereco)) {
                throw new DestinoBloqueado("destino interno recusado: " + host);
            }
        }
        return enderecos;
    }
