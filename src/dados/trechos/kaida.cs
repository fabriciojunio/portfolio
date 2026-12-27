    void TickAvisando()
    {
        // recua um passo antes de disparar: é o "aviso" que o jogador aprende a ler
        rb.velocity = new Vector2(-facing * moveSpeed * 0.4f, rb.velocity.y);
        if (phaseTimer <= 0f)
        {
            phase = Phase.Investindo;
            phaseTimer = chargeDuration;
            if (animator != null) animator.Play("run");
        }
    }

    void TickInvestindo()
    {
        rb.velocity = new Vector2(facing * chargeSpeed, rb.velocity.y);

        // bateu na parede ou chegou na beirada: para e fica tonto
        if (HasWallAhead() || !HasFloorAhead() || phaseTimer <= 0f)
        {
            phase = Phase.Recuperando;
            phaseTimer = recoverTime;
            rb.velocity = new Vector2(0f, rb.velocity.y);
            if (animator != null) animator.Play("idle");
            return;
        }

        // atropela quem estiver no caminho
        var hit = Physics2D.OverlapCircle(transform.position, attackRange, playerLayer);
        if (hit != null)
        {
            target = hit.transform;
            TryContactAttack();
            phase = Phase.Recuperando;
            phaseTimer = recoverTime;
        }
    }
