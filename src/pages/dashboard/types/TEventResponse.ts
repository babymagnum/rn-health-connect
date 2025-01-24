export type TEventResponse = {
    message?: string;
    title?: string;
    subtitle?: string;
    event?: TEvent;
    info?: TInfo;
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
    updated_by?: null;
};

export type TInfo = {
    rank?: number;
    totalmember?: number;
    totalstep?: number;
    today?: any[];
};
