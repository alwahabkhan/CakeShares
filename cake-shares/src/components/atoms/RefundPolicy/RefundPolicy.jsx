import React from "react";
import styled from "styled-components";

const RefundPolicy = () => {
    return (
        <Container>
            <Intro>
                <strong>Effective Date:</strong> 7th April 2025
                <br /><br />
                At Cakeshares, we prioritize transparency and clarity in all investment-related dealings.
            </Intro>

            <PolicyRow>
                <Title>1. No Refund Policy</Title>
                <Text>
                    As a fractional investment platform, Cakeshares does not offer refunds under any circumstances. Investments are made at your own discretion, and once processed, funds are allocated toward investment products or opportunities.
                </Text>
            </PolicyRow>

            <PolicyRow>
                <Title>2. Return on Investment</Title>
                <Text>
                    Returns, if any, are based solely on the performance of the underlying assets. Cakeshares makes no guarantees of profit or specific outcomes.
                </Text>
            </PolicyRow>

            <PolicyRow>
                <Title>3. Investor Responsibility</Title>
                <Text>
                    By using our platform, you acknowledge and agree that:<br />
                    <br />
                    • All investments carry risk, including potential loss of capital.<br />
                    • Cakeshares is not responsible for market fluctuations or project performance.<br />
                    • You are solely responsible for evaluating and assuming the risk of any investment decision.
                </Text>
            </PolicyRow>

            <PolicyRow>
                <Title>4. Dispute Resolution</Title>
                <Text>
                    In case of concerns, please contact our support team. While we will address queries professionally, we are not liable for any refund requests due to the nature of investment.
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

export default RefundPolicy;
