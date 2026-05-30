package com.bidvault.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class AuctionDtos {
    public record AuctionResponse(
            Long id,
            String title,
            String description,
            LocalDate date,
            LocalTime time,
            String status,
            String category,
            String location,
            Integer capacity,
            String coverImageUrl
    ) {}

    public record ProductResponse(
            Long id,
            Long auctionId,
            String title,
            String description,
            BigDecimal basePrice,
            BigDecimal commission,
            BigDecimal currentPrice,
            boolean available,
            boolean sold,
            String imageUrl,
            String documentationUrl
    ) {}

    public record BidRequest(Long userId, BigDecimal amount) {}
    public record BidResponse(Long id, Long productId, Long userId, String userName, BigDecimal amount, boolean winner, LocalDateTime createdAt) {}
}
