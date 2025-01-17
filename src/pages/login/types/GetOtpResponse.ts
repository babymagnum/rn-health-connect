export type GetOtpResponse = {
    message?: string;
    data?: GetOtpData;
};

export type GetOtpData = {
    nik?: string;
    name?: string;
    token?: string;
    email?: string;
};
