import React from "react";
import styled from "styled-components";

const PrivacyPolicy = () => {
  return (
    <Container>
      <Intro>
        <strong>Effective Date:</strong> 7th April 2025
        <br></br>
        Cakeshares is committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your data.
      </Intro>

      <PolicyRow>
        <Title>1. Information We Collect</Title>
        <Text>
          Personal information (name, email, phone number)<br />
          Financial data (bank details, transaction history)<br />
          Usage data (IP address, browser type, usage patterns)
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>2. How We Use Your Information</Title>
        <Text>
          To verify identity and process investments<br />
          To personalize user experience<br />
          To comply with legal and regulatory obligations<br />
          For customer support and communication
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>3. Data Security</Title>
        <Text>
          We implement industry-standard security measures to protect your data from unauthorized access, alteration, or disclosure.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>4. Data Sharing</Title>
        <Text>
          We do not sell your data. Information may be shared with trusted third parties only for operational, compliance, or legal purposes.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>5. Cookies and Tracking</Title>
        <Text>
          We use cookies to enhance your experience. You can manage cookie preferences through your browser settings.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>6. User Rights</Title>
        <Text>
          You may access, update, or request deletion of your personal data, subject to legal and regulatory requirements.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>7. Third-Party Links</Title>
        <Text>
          Our platform may contain links to external sites. We are not responsible for their privacy practices.
        </Text>
      </PolicyRow>

      <PolicyRow>
        <Title>8. Policy Changes</Title>
        <Text>
          We may update this Privacy Policy periodically. Changes will be posted on this page with an updated effective date.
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

export default PrivacyPolicy;
