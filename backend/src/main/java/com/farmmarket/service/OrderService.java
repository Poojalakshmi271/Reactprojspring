package com.farmmarket.service;

import com.farmmarket.dto.OrderRequest;
import com.farmmarket.entity.*;
import com.farmmarket.repository.OrderRepository;
import com.farmmarket.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final ProductRepository productRepo;
    private final OrderRepository orderRepo;

    @Transactional
    public Order place(OrderRequest req, User buyer) {
        if (req.items() == null || req.items().isEmpty())
            throw new IllegalArgumentException("Cart is empty");

        Order order = new Order();
        order.setBuyer(buyer);
        order.setStatus(OrderStatus.PLACED);
        order.setCreatedAt(LocalDateTime.now());
        BigDecimal total = BigDecimal.ZERO;

        for (OrderRequest.Item it : req.items()) {
            if (it.quantity() <= 0) throw new IllegalArgumentException("Quantity must be positive");
            Product p = productRepo.findById(it.productId())
                    .orElseThrow(() -> new IllegalArgumentException("Product not found"));
            if (p.getStockKg() < it.quantity())
                throw new IllegalStateException("Insufficient stock for " + p.getName()
                        + " (available: " + p.getStockKg() + " kg)");

            p.setStockKg(p.getStockKg() - it.quantity()); // flushed with @Version check

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProduct(p);
            oi.setQuantity(it.quantity());
            oi.setPrice(p.getPricePerKg());
            order.getItems().add(oi);

            total = total.add(p.getPricePerKg().multiply(BigDecimal.valueOf(it.quantity())));
        }
        order.setTotal(total);
        return orderRepo.save(order);
    }

    @Transactional
    public Order updateStatus(Long orderId, OrderStatus newStatus, User farmer) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        boolean mine = order.getItems().stream()
                .anyMatch(i -> i.getProduct().getFarmer().getId().equals(farmer.getId()));
        if (!mine) throw new IllegalStateException("This order does not contain your products");

        OrderStatus cur = order.getStatus();
        if (cur == OrderStatus.DELIVERED || cur == OrderStatus.CANCELLED)
            throw new IllegalStateException("Order is already " + cur);

        if (newStatus == OrderStatus.CANCELLED) {
            for (OrderItem i : order.getItems()) { // give stock back
                Product p = i.getProduct();
                p.setStockKg(p.getStockKg() + i.getQuantity());
            }
        }
        order.setStatus(newStatus);
        return order;
    }
}
