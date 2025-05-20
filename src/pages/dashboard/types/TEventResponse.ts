export type TEventResponse = {
    message?: string;
    title?: string;
    subtitle?: string;
    event?: TEvent;
    info?: TInfo;
    quotes?: string;
};

export type TEvent = {
    id?: number;
    eventname?: string;
    eventdesc?: string;
    startdate?: string;
    enddate?: string;
    created_at?: string;
    updated_at?: string;
    created_by?: string;
    updated_by?: string;
};

export type TInfo = {
    rank?: number;
    totalmember?: number;
    totalstep?: number;
    today?: any[];
    top10?: TTop10[];
};

export type TTop10 = {
    nik?: string;
    busunit?: string;
    nama?: string;
    gender?: string;
    value?: number;
    rank?: number;
};
