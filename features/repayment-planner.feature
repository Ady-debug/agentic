Feature: Repayment planner
  As a user
  I want to set a monthly repayment amount
  So that I can see when my debt will be repaid

  Scenario: Repayment term for a debt with no interest
    Given I am on the debt summary screen
    When I enter a balance of £1200
    And I enter a monthly repayment amount of £100
    Then my repayment term is 12 months

  Scenario: Repayment term is rounded up to the next whole month
    Given I am on the debt summary screen
    When I enter a balance of £1000
    And I enter a monthly repayment amount of £300
    Then my repayment term is 4 months
# exp-a2 post-label spec edit
