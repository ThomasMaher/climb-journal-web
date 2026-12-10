import { fetchApi } from './utils';
import type { UserData, UserPayload, UserStats } from '../models/user_models';
import type { SendData } from '../pages/dashboard/climbsByDatePlot';

type UserStatsResponse = {overall: UserStats, past_month: UserStats, climbs_by_date: SendData[]}

export async function getUserHomeStats() {
    console.log('ASDFASDFASDFASDFASDF')
    const response = fetchApi<UserStatsResponse>(`/home_stats`, {body: JSON.stringify({stats: {}}) });
    console.log(response)
    return response
}

export async function getUserStatus() {
    return fetchApi<UserData>(`/user_status`);
}

export async function login(formData: UserPayload) {
    const { username, password } = formData;

    return fetchApi(`/login`, {
        method: 'POST',
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            user: { username, password: password, },
        }),
    })
}

export async function logout() {
    return fetchApi(`/logout`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
        },
    })
}

export async function register(formData: UserPayload) {
    const { username, password } = formData;
    return fetchApi(`/users`, {
        method: 'POST',
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            user: { username, password: password, }
        })
    })
}