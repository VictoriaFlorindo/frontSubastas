package com.bidvault.repository;

import com.bidvault.model.Bid;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByProductIdOrderByAmountDesc(Long productId);
    List<Bid> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Bid> findTopByProductIdOrderByAmountDesc(Long productId);
}
