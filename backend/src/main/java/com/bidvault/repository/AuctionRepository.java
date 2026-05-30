package com.bidvault.repository;

import com.bidvault.model.Auction;
import com.bidvault.model.AuctionStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionRepository extends JpaRepository<Auction, Long> {
    List<Auction> findByStatusOrderByDateAscTimeAsc(AuctionStatus status);
}
