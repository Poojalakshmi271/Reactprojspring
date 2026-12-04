package com.farmmarket.controller;

import com.farmmarket.dto.OrderRequest;
import com.farmmarket.entity.Order;
import com.farmmarket.entity.User;
import com.farmmarket.repository.OrderRepository;
import com.farmmarket.repository.UserRepository;
import com.farmmarket.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/buyer")
@RequiredArgsConstructor
public class BuyerController {
    private final UserRepository userRepo;
    private final OrderRepository orderRepo;
    private final OrderService orderService;

    @PostMapping("/orders")
    public Order place(@RequestBody OrderRequest req, Authentication a) {
        User buyer = userRepo.findByEmail(a.getName()).orElseThrow();
        return orderService.place(req, buyer);
    }

    @GetMapping("/orders")
    public List<Order> myOrders(Authentication a) {
        User buyer = userRepo.findByEmail(a.getName()).orElseThrow();
        return orderRepo.findByBuyerIdOrderByIdDesc(buyer.getId());
    }
}
