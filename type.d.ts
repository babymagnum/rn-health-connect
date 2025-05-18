// type TestingUIProps = {
//     platform: string // Android, iOS
// }

import { TTop10 } from './src/pages/dashboard/types/TEventResponse';

type LeaderboardProps = {
    eventName: string;
    startDate: string;
    endDate: string;
    top10: TTop10[];
    isInSameYear: boolean;
};

export type RootStackParamList = {
    // TestingUI: TestingUIProps | undefined; // if you want to force the props to be passing, you can remove undefined from here
    Login: undefined;
    Dashboard: undefined;
    Setting: undefined;
    PrimaChat: undefined;
    Leaderboard: LeaderboardProps;
};
