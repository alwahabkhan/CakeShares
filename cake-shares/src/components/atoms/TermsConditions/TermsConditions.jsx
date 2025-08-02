import React from "react";
import styled from "styled-components";

const TermsAndConditions = () => {
  return (
    <Container>
      <Intro>
        <strong>Effective Date:</strong> 7th April 2025
        <br /><br />
        Welcome to Cakeshares. By accessing our platform or utilizing our services, you agree to be bound by the following Terms and Conditions. Please read them carefully.
      </Intro>

      <PolicyRow>
        <Title>1. Acceptance of Terms</Title>
        <Text>
          By using Cakeshares, you agree to comply with these Terms and any additional guidelines or policies referenced herein.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>2. Eligibility</Title>
        <Text>
          To use our services, you must be at least 18 years old and legally capable of entering into a binding agreement.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>3. Nature of Investment</Title>
        <Text>
          Cakeshares offers fractional investment opportunities. Investments carry inherent risks, including loss of capital. Past performance does not guarantee future returns. You acknowledge that you are solely responsible for your investment decisions.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>4. User Responsibilities</Title>
        <Text>
          Provide accurate, complete information.<br />
          Maintain confidentiality of account credentials.<br />
          Comply with all applicable laws and regulations.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>5. No Financial Advice</Title>
        <Text>
          Cakeshares does not provide financial, legal, or tax advice. Information on our platform is for informational purposes only.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>6. Risk Disclosure</Title>
        <Text>
          Investing involves risk. The value of investments may fluctuate, and there is no guarantee of profit or protection from loss.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>7. Account Suspension/Termination</Title>
        <Text>
          We reserve the right to suspend or terminate accounts for violation of these Terms or misuse of the platform.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>8. Intellectual Property</Title>
        <Text>
          All content, trademarks, and data on Cakeshares are the property of Cakeshares or its licensors. Unauthorized use is prohibited.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>9. Limitation of Liability</Title>
        <Text>
          Cakeshares is not liable for any direct, indirect, or consequential losses arising from the use of our platform or investment decisions.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>10. Governing Law</Title>
        <Text>
          These Terms are governed by the laws of [Insert Jurisdiction]. Any disputes shall be subject to the exclusive jurisdiction of the courts in that location.
        </Text>
      </PolicyRow>
    </Container>
  );
};

const Container = styled.div`
  padding: 30px;
  max-width: 900px;
  margin: auto;
  font-family: "Outfit", sans-serif;
`;

const Intro = styled.p`
  font-size: 16px;
  margin-bottom: 24px;
  text-align: justify;
`;

const PolicyRow = styled.div`
  display: flex;
  align-items: flex-start;
  margin-bottom: 20px;
`;

const Title = styled.span`
  flex: 1;
  font-weight: 600;
  min-width: 250px;
`;

const Text = styled.p`
  flex: 3;
  text-align: justify;
  margin: 0;
`;

export default TermsAndConditions;
