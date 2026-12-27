import {ValidationError} from '../domain/trip.js';

// Only documented status codes cross the UI boundary, never raw SDK messages or URLs.
export function googleServiceError(error, fallback, context = fallback) {
  const advice={
    PERMISSION_DENIED:'Google 拒絕存取；請由建立者核對 API、Key 限制及計費狀態。',
    REQUEST_DENIED:'Google 拒絕存取；請由建立者核對 API、Key 限制及計費狀態。',
    UNAUTHENTICATED:'Google 驗證失敗；請由建立者核對 Browser Key。',
    RESOURCE_EXHAUSTED:'Google 額度不足；請由建立者檢查服務配額。',
    OVER_QUERY_LIMIT:'Google 請求超過額度；請稍後再試或由建立者檢查配額。',
    INVALID_ARGUMENT:'Google 不接受這次請求；請檢查地點與交通方式。',
    ZERO_RESULTS:'Google 找不到結果；請修改地點或使用手動資料。',
    NOT_FOUND:'Google 找不到指定地點；請重新搜尋或使用手動資料。',
    DEADLINE_EXCEEDED:'Google 回應逾時；請檢查網路後再試。',
    UNAVAILABLE:'Google 服務暫時無法使用；請稍後再試。',
  };
  const code=error?.code;
  if(typeof code!=='string' || !Object.hasOwn(advice,code)) return new ValidationError(fallback);
  return new ValidationError(`${context} Google：${code}。${advice[code]}`);
}
