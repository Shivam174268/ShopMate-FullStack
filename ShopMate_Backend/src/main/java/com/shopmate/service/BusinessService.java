
package com.shopmate.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.shopmate.dto.BusinessResponse;
import com.shopmate.entity.Business;
import com.shopmate.entity.User;
import com.shopmate.repository.BusinessRepository;
import com.shopmate.repository.UserRepository;

@Service
public class BusinessService {

    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;

    public BusinessService(
            BusinessRepository businessRepository,
            UserRepository userRepository) {

        this.businessRepository = businessRepository;
        this.userRepository = userRepository;
    }

    // Add Business
    @Transactional
    public BusinessResponse saveBusiness(Business business, String email) {

        User user = userRepository.findByEmail(email);

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            throw new RuntimeException(
                    "Only Business Owners can register businesses");
        }

        boolean exists =
                businessRepository.existsByBusinessNameAndOwner_Email(
                        business.getBusinessName(), email);

        if (exists) {
            throw new RuntimeException("Business already exists");
        }

        business.setOwner(user);

        return new BusinessResponse(
                businessRepository.save(business));
    }

    // Get All Businesses
    @Transactional(readOnly = true)
    public List<BusinessResponse> getAllBusinesses() {

        return businessRepository.findAll()
                .stream()
                .map(BusinessResponse::new)
                .toList();
    }

    // Get My Businesses
    @Transactional(readOnly = true)
    public List<BusinessResponse> getMyBusinesses(String email) {

        return businessRepository.findAllByOwner_Email(email)
                .stream()
                .map(BusinessResponse::new)
                .toList();
    }

    // Get Business By ID
    @Transactional(readOnly = true)
    public Optional<BusinessResponse> getBusinessById(Integer id) {

        return businessRepository.findById(id)
                .map(BusinessResponse::new);
    }

    // Update Business
    @Transactional
    public BusinessResponse updateBusiness(
            Integer id,
            Business updatedBusiness,
            String email) {

        Business existingBusiness = businessRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Business not found"));

        if (!existingBusiness.getOwner().getEmail()
                .equalsIgnoreCase(email)) {

            throw new RuntimeException(
                    "You cannot update another owner's business");
        }

        existingBusiness.setBusinessName(
                updatedBusiness.getBusinessName());

        existingBusiness.setCategory(
                updatedBusiness.getCategory());

        existingBusiness.setDescription(
                updatedBusiness.getDescription());

        existingBusiness.setAddress(
                updatedBusiness.getAddress());

        existingBusiness.setCity(
                updatedBusiness.getCity());

        existingBusiness.setPhone(
                updatedBusiness.getPhone());

        existingBusiness.setEmail(
                updatedBusiness.getEmail());

        existingBusiness.setOpeningTime(
                updatedBusiness.getOpeningTime());

        existingBusiness.setClosingTime(
                updatedBusiness.getClosingTime());

        return new BusinessResponse(
                businessRepository.save(existingBusiness));
    }

    // Delete Business
    @Transactional
    public boolean deleteBusiness(Integer id, String email) {

        Business business = businessRepository.findById(id)
                .orElse(null);

        if (business == null) {
            return false;
        }

        if (!business.getOwner().getEmail()
                .equalsIgnoreCase(email)) {

            throw new RuntimeException(
                    "You cannot delete another owner's business");
        }

        businessRepository.delete(business);

        return true;
    }

    // Get All Categories
    @Transactional(readOnly = true)
    public List<String> getAllCategories() {

        return businessRepository.findAllCategories();
    }

    // Search Businesses
    @Transactional(readOnly = true)
    public List<BusinessResponse> searchBusinesses(String keyword) {

        if (keyword == null || keyword.trim().isEmpty()) {
            return getAllBusinesses();
        }

        return businessRepository.searchBusinesses(keyword.trim())
                .stream()
                .map(BusinessResponse::new)
                .toList();
    }
}
