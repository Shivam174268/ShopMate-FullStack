package com.shopmate.dto;

import java.time.LocalTime;

import com.shopmate.entity.Business;

public class BusinessResponse {

    private final Integer id;
    private final String businessName;
    private final String category;
    private final String description;
    private final String phone;
    private final String email;
    private final String address;
    private final String city;
    private final LocalTime openingTime;
    private final LocalTime closingTime;

    private final Integer ownerId;
    private final String ownerName;
    private final String ownerEmail;

    public BusinessResponse(Business business) {

        this.id = business.getId();
        this.businessName = business.getBusinessName();
        this.category = business.getCategory();
        this.description = business.getDescription();
        this.phone = business.getPhone();
        this.email = business.getEmail();
        this.address = business.getAddress();
        this.city = business.getCity();
        this.openingTime = business.getOpeningTime();
        this.closingTime = business.getClosingTime();

        if (business.getOwner() != null) {

            this.ownerId = business.getOwner().getId();
            this.ownerName = business.getOwner().getName();
            this.ownerEmail = business.getOwner().getEmail();

        } else {

            this.ownerId = null;
            this.ownerName = null;
            this.ownerEmail = null;
        }
    }

    public Integer getId() {
        return id;
    }

    public String getBusinessName() {
        return businessName;
    }

    public String getCategory() {
        return category;
    }

    public String getDescription() {
        return description;
    }

    public String getPhone() {
        return phone;
    }

    public String getEmail() {
        return email;
    }

    public String getAddress() {
        return address;
    }

    public String getCity() {
        return city;
    }

    public LocalTime getOpeningTime() {
        return openingTime;
    }

    public LocalTime getClosingTime() {
        return closingTime;
    }

    public Integer getOwnerId() {
        return ownerId;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public String getOwnerEmail() {
        return ownerEmail;
    }
}