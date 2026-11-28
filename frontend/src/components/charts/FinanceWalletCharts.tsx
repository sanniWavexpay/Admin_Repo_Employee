import AreaChart from './AreaChart';
import DoughnutChart from './DoughnutChart';
import BarChart from './BarChart';
import CircleProgress from './CircleProgress';

export const BalanceChart = () => (
    <BarChart
        labels={['Jan-15', 'Jan-30', 'Feb-15', 'Feb-30', 'Mar-15', 'Mar-30', 'Apr-15', 'Apr-30', 'May-15', 'May-30', 'Jun-15', 'Jun-30', 'Jul-15', 'Jul-30', 'Aug-15', 'Aug-30']}
        datasets={[
            {
                data: [15, 10, 20, 15, 25, 20, 15, 10, 30, 15, 10, 20, 15, 25, 20, 30],
                label: 'Income',
                color: '#08a046',
                fillColor: 'rgba(8, 160, 70, 0.5)',
                borderRadius: 15,
                barThickness: 25,
                gradient: { start: 'rgba(8, 160, 69, 0.0)', end: 'rgba(8, 160, 69, 1)' }
            },
            {
                data: [8, 15, 12, 18, 14, 22, 18, 22, 18, 8, 15, 12, 18, 14, 22, 18],
                label: 'Expenses',
                color: '#dc3545',
                fillColor: 'rgba(220, 53, 69, 0.3)',
                borderRadius: 15,
                barThickness: 25,
                gradient: { start: 'rgba(220, 53, 69, 0.0)', end: 'rgba(220, 53, 69, 1)' }
            },
            {
                data: [10, 5, 15, 10, 20, 18, 25, 11, 10, 20, 9, 12, 10, 21, 13, 22],
                label: 'Investments',
                color: '#0d6efd',
                fillColor: 'rgba(13, 110, 253, 0.5)',
                borderRadius: 15,
                barThickness: 25,
                gradient: { start: 'rgba(13, 110, 253, 0.0)', end: 'rgba(13, 110, 253, 1)' }
            },
        ]}
        height={250}
    />
);

export const OffersChart = () => (
    <AreaChart
        labels={['1', '2', '3', '4', '5']}
        data={[10, 20, 15, 25, 20]}
        color="#08a046"
        fillColor="rgba(25, 135, 84, 0.5)"
        height={60}
    />
);

export const AssetsYellowChart = () => (
    <AreaChart
        labels={['1', '2', '3', '4', '5']}
        data={[15, 10, 20, 15, 25]}
        color="#ffc107"
        fillColor="rgba(255, 193, 7, 0.5)"
        height={70}
    />
);

export const AssetsRedChart = () => (
    <AreaChart
        labels={['1', '2', '3', '4', '5']}
        data={[25, 20, 30, 25, 35]}
        color="#dc3545"
        fillColor="rgba(220, 53, 69, 0.5)"
        height={70}
    />
);

export const AverageExpensesChart = () => (
    <DoughnutChart
        labels={['Food', 'Travel', 'Shopping', 'Others']}
        data={[30, 20, 25, 25]}
        colors={['#0d6efd', '#08a046', '#ffc107', '#dc3545']}
        rotation={-90}
        circumference={180}
        cutout="70%"
        height={200}
    />
);

export const InvestmentChart = () => (
    <BarChart
        labels={['Jan', 'Feb', 'Mar', 'Apr', 'May']}
        data={[12, 19, 3, 5, 2]}
        color="#ffc107"
        height={100}
    />
);

export const SendMoneyCircle = () => <CircleProgress percentage={75} color="#0d6efd" size={50} fillText={true} />;
export const PayBillsCircle = () => <CircleProgress percentage={60} color="#08a046" size={50} fillText={true} />;
export const BookTicketCircle = () => <CircleProgress percentage={45} color="#dc3545" size={50} fillText={true} />;
export const PayPremiumsCircle = () => <CircleProgress percentage={85} color="#ffc107" size={50} fillText={true} />;
export const TotalBillsCircle = () => <CircleProgress percentage={70} color="#0d6efd" size={60} />;
export const PaidBillsCircle = () => <CircleProgress percentage={50} color="#ffc107" size={60} />;
export const PendingBillsCircle = () => <CircleProgress percentage={30} color="#dc3545" size={60} />;
export const SentMoneyWhiteCircle = () => <CircleProgress percentage={90} color="#ffffff" trailOpacity={0.2} size={60} />;

export const CryptoETHChart = () => (
    <AreaChart
        labels={['1', '2', '3', '4', '5', '6', '7']}
        data={[65, 59, 80, 81, 56, 55, 40]}
        color="#0d6efd"
        fillColor="rgba(13, 110, 253, 0.5)"
        height={70}
    />
);

export const CryptoETCChart = () => (
    <AreaChart
        labels={['1', '2', '3', '4', '5', '6', '7']}
        data={[28, 48, 40, 19, 86, 27, 90]}
        color="#08a046"
        fillColor="rgba(25, 135, 84, 0.5)"
        height={70}
    />
);

export const CryptoXMRChart = () => (
    <AreaChart
        labels={['1', '2', '3', '4', '5', '6', '7']}
        data={[18, 48, 77, 9, 100, 27, 40]}
        color="#ffc107"
        fillColor="rgba(255, 193, 7, 0.5)"
        height={70}
    />
);

export const CryptoSHIBChart = () => (
    <AreaChart
        labels={['1', '2', '3', '4', '5', '6', '7']}
        data={[65, 59, 80, 81, 56, 55, 40]}
        color="#dc3545"
        fillColor="rgba(220, 53, 69, 0.5)"
        height={70}
    />
);

export const CryptoTransactionChart = () => (
    <BarChart
        labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
        data={[12, 19, 3, 5, 2, 3, 9]}
        color="#0d6efd"
        height={200}
    />
);

export const CryptoETHCircle = () => <CircleProgress percentage={85} color="#0d6efd" />;
export const CryptoETCCircle = () => <CircleProgress percentage={65} color="#08a046" />;
export const CryptoXMRCircle = () => <CircleProgress percentage={45} color="#ffc107" />;
export const CryptoSHIBCircle = () => <CircleProgress percentage={25} color="#dc3545" />;
export const CryptoTransactionCircle = () => <CircleProgress percentage={75} color="#0d6efd" />;
