package com.farmmarket.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter @Setter @NoArgsConstructor
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String category;
    private BigDecimal pricePerKg;
    private Double stockKg;
    private String imageUrl;
    private LocalDate harvestDate;

    @ManyToOne
    @JsonIgnoreProperties({"email", "phone", "role"})
    private User farmer;

    @Version
    private Long version; // optimistic locking: prevents overselling
}
