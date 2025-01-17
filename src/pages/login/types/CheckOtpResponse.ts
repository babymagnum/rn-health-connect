export type CheckOtpResponse = {
    message?: string;
    data?: CheckOtpData;
};

export type CheckOtpData = {
    nik?: string;
    token?: string;
    email?: string;
};
