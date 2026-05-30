package com.bidvault.dto;

public class ProfileDtos {
    public record FavoriteRequest(Long userId, Long productId) {}
    public record NotificationResponse(Long id, String title, String message, boolean readed, String createdAt) {}
    public record PaymentMethodRequest(Long userId, String brand, String lastFour, String expiration, boolean preferred) {}
    public record PaymentMethodResponse(Long id, String brand, String lastFour, String expiration, boolean preferred) {}
    public record AddressRequest(Long userId, String street, String city, String province, String postalCode, boolean preferred) {}
    public record AddressResponse(Long id, String street, String city, String province, String postalCode, boolean preferred) {}
}
