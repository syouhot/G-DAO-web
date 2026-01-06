/*
 * 规则查询 Hook
 */

import { RULE_CONSTANTS } from '@/config/constant'
export const useGetRule = () => {
    const getRule = (type: keyof typeof RULE_CONSTANTS) => {
        if (!RULE_CONSTANTS[type]) {
            return ""
        }
        return RULE_CONSTANTS[type]
    }
    return {
        getRule,
    }
}

