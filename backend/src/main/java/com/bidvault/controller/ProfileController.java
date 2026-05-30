package com.bidvault.controller;

import com.bidvault.dto.AuctionDtos.ProductResponse;
import com.bidvault.dto.ProfileDtos.AddressRequest;
import com.bidvault.dto.ProfileDtos.AddressResponse;
import com.bidvault.dto.ProfileDtos.FavoriteRequest;
import com.bidvault.dto.ProfileDtos.NotificationResponse;
import com.bidvault.dto.ProfileDtos.PaymentMethodRequest;
import com.bidvault.dto.ProfileDtos.PaymentMethodResponse;
import com.bidvault.model.Address;
import com.bidvault.model.Favorite;
import com.bidvault.model.PaymentMethod;
import com.bidvault.model.Product;
import com.bidvault.model.User;
import com.bidvault.repository.AddressRepository;
import com.bidvault.repository.FavoriteRepository;
import com.bidvault.repository.NotificationRepository;
import com.bidvault.repository.PaymentMethodRepository;
import com.bidvault.repository.ProductRepository;
import com.bidvault.repository.UserRepository;
import com.bidvault.service.MapperService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/users/{userId}")
public class ProfileController {
    private final UserRepository users;
    private final ProductRepository products;
    private final FavoriteRepository favorites;
    private final NotificationRepository notifications;
    private final PaymentMethodRepository paymentMethods;
    private final AddressRepository addresses;
    private final MapperService mapper;

    public ProfileController(UserRepository users, ProductRepository products, FavoriteRepository favorites,
                             NotificationRepository notifications, PaymentMethodRepository paymentMethods,
                             AddressRepository addresses, MapperService mapper) {
        this.users = users;
        this.products = products;
        this.favorites = favorites;
        this.notifications = notifications;
        this.paymentMethods = paymentMethods;
        this.addresses = addresses;
        this.mapper = mapper;
    }

    @GetMapping("/favorites")
    public List<ProductResponse> favorites(@PathVariable Long userId) {
        requireUser(userId);
        return favorites.findByUserId(userId).stream().map(Favorite::getProduct).map(mapper::toProduct).toList();
    }

    @PostMapping("/favorites")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse addFavorite(@PathVariable Long userId, @Valid @RequestBody FavoriteRequest request) {
        User user = requireUser(userId);
        Product product = products.findById(request.productId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
        if (!favorites.existsByUserIdAndProductId(userId, product.getId())) {
            Favorite favorite = new Favorite();
            favorite.setUser(user);
            favorite.setProduct(product);
            favorites.save(favorite);
        }
        return mapper.toProduct(product);
    }

    @DeleteMapping("/favorites/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFavorite(@PathVariable Long userId, @PathVariable Long productId) {
        requireUser(userId);
        favorites.findByUserIdAndProductId(userId, productId).ifPresent(favorites::delete);
    }

    @GetMapping("/notifications")
    public List<NotificationResponse> notifications(@PathVariable Long userId) {
        requireUser(userId);
        return notifications.findByUserIdOrderByCreatedAtDesc(userId).stream().map(mapper::toNotification).toList();
    }

    @GetMapping("/payment-methods")
    public List<PaymentMethodResponse> paymentMethods(@PathVariable Long userId) {
        requireUser(userId);
        return paymentMethods.findByUserId(userId).stream().map(mapper::toPaymentMethod).toList();
    }

    @PostMapping("/payment-methods")
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentMethodResponse addPaymentMethod(@PathVariable Long userId, @RequestBody PaymentMethodRequest request) {
        User user = requireUser(userId);
        PaymentMethod method = new PaymentMethod();
        method.setUser(user);
        method.setBrand(request.brand());
        method.setLastFour(request.lastFour());
        method.setExpiration(request.expiration());
        method.setPreferred(request.preferred());
        return mapper.toPaymentMethod(paymentMethods.save(method));
    }

    @GetMapping("/addresses")
    public List<AddressResponse> addresses(@PathVariable Long userId) {
        requireUser(userId);
        return addresses.findByUserId(userId).stream().map(mapper::toAddress).toList();
    }

    @PostMapping("/addresses")
    @ResponseStatus(HttpStatus.CREATED)
    public AddressResponse addAddress(@PathVariable Long userId, @RequestBody AddressRequest request) {
        User user = requireUser(userId);
        Address address = new Address();
        address.setUser(user);
        address.setStreet(request.street());
        address.setCity(request.city());
        address.setProvince(request.province());
        address.setPostalCode(request.postalCode());
        address.setPreferred(request.preferred());
        return mapper.toAddress(addresses.save(address));
    }

    private User requireUser(Long userId) {
        return users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }
}
