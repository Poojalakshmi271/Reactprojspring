package com.farmmarket.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank String name,
        String category,
        @NotNull @DecimalMin("0.01") BigDecimal pricePerKg,
        @NotNull @DecimalMin("0") Double stockKg,
        String imageUrl) {}
