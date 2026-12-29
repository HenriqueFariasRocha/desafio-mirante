package com.mirante.eventos.repository;

import com.mirante.eventos.model.Evento;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Acesso a dados da entidade {@link Evento}.
 *
 * <p>As consultas já filtram automaticamente os registros excluídos
 * logicamente ({@code deleted = true}), já que o sistema utiliza soft delete.</p>
 */
public interface EventoRepository extends JpaRepository<Evento, Long> {

    Page<Evento> findByDeletedFalse(Pageable pageable);

    Optional<Evento> findByIdAndDeletedFalse(Long id);

}
