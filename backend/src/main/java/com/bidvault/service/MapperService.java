package com.bidvault.service;

import com.bidvault.dto.AuctionDtos.AuctionResponse;
import com.bidvault.dto.AuctionDtos.BidResponse;
import com.bidvault.dto.AuctionDtos.ProductResponse;
import com.bidvault.dto.AuthDtos.UserResponse;
import com.bidvault.dto.ProfileDtos.AddressResponse;
import com.bidvault.dto.ProfileDtos.NotificationResponse;
import com.bidvault.dto.ProfileDtos.PaymentMethodResponse;
import com.bidvault.model.Address;
import com.bidvault.model.Auction;
import com.bidvault.model.Bid;
import com.bidvault.model.Notification;
import com.bidvault.model.PaymentMethod;
import com.bidvault.model.Product;
import com.bidvault.model.User;
import com.bidvault.repository.BidRepository;
import java.math.BigDecimal;
import org.springframework.stereotype.Service;

@Service
public class MapperService {
    private final BidRepository bidRepository;

    public MapperService(BidRepository bidRepository) {
        this.bidRepository = bidRepository;
    }

    public UserResponse toUser(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getDocumentNumber(), user.getPhone(),
                user.getRole().name(), user.getCategory().name());
    }

    public AuctionResponse toAuction(Auction auction) {
        return new AuctionResponse(auction.getId(), auction.getTitle(), auction.getDescription(), auction.getDate(),
                auction.getTime(), auction.getStatus().name(), auction.getCategory().name(), auction.getLocation(),
                auction.getCapacity(), auction.getCoverImageUrl());
    }

    public ProductResponse toProduct(Product product) {
        BigDecimal current = bidRepository.findTopByProductIdOrderByAmountDesc(product.getId())
                .map(Bid::getAmount)
                .orElse(product.getBasePrice());
        return new ProductResponse(product.getId(), product.getAuction().getId(), product.getTitle(), product.getDescription(),
                product.getBasePrice(), product.getCommission(), current, product.isAvailable(), product.isSold(),
                product.getImageUrl(), product.getDocumentationUrl());
    }

    public BidResponse toBid(Bid bid) {
        return new BidResponse(bid.getId(), bid.getProduct().getId(), bid.getUser().getId(), bid.getUser().getName(),
                bid.getAmount(), bid.isWinner(), bid.getCreatedAt());
    }

    public NotificationResponse toNotification(Notification notification) {
        return new NotificationResponse(notification.getId(), notification.getTitle(), notification.getMessage(),
                notification.isReaded(), notification.getCreatedAt().toString());
    }

    public PaymentMethodResponse toPaymentMethod(PaymentMethod method) {
        return new PaymentMethodResponse(method.getId(), method.getBrand(), method.getLastFour(), method.getExpiration(),
                method.isPreferred());
    }

    public AddressResponse toAddress(Address address) {
        return new AddressResponse(address.getId(), address.getStreet(), address.getCity(), address.getProvince(),
                address.getPostalCode(), address.isPreferred());
    }
}
