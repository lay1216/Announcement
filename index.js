// index.js - 登录验证逻辑

// ========== 待办：实际验证逻辑（留空区域） ==========
// 当前采用演示映射表，后续请替换为真实后端验证或加密逻辑
// 映射规则：输入邀请码 -> 权限数字 (0,1,2,3)
// 注意：以下仅作为示例方便测试，你可以随意修改。
// 预留接口：你可以将这块完全替换成 AJAX 请求、JWT 解码或加密算法。
// ---------- 模幂运算（快速幂取模） ----------
function modPow(base, exponent, modulus) {
    if (modulus === 1n) return 0n;
    let result = 1n;
    base = base % modulus;
    while (exponent > 0n) {
        if (exponent % 2n === 1n) {
            result = (result * base) % modulus;
        }
        exponent = exponent >> 1n;
        base = (base * base) % modulus;
    }
    return result;
}

// ---------- 公钥（从 Python 生成后复制到此） ----------
// 例如: "65537,1234567890123456789..."
const PUBLIC_KEY_STR = "65537,76151746988381968224621397324397531517854939751296788536309523351603532420641526630402544051636890548128753014873343269187346712504421502676041788283999840191972591254479197331238659140712958356727743835472437917598361464833818865238433830234049077750823523509366332289124955097085761707598151112787472197953";   // 请替换为实际公钥字符串

// ---------- 解析邀请码 ----------
function convertInviteCodeToPermission(inviteCode) {
    // 解析公钥
    const parts = PUBLIC_KEY_STR.split(',');
    const e = BigInt(parts[0]);
    const n = BigInt(parts[1]);

    // 固定密文长度为 256 个十六进制字符
    const HEX_LEN = 256;
    if (inviteCode.length < HEX_LEN) {
        return -1;   // 无效邀请码
    }
    const hexC = inviteCode.slice(-HEX_LEN);
    const c = BigInt('0x' + hexC);

    // 公钥解密
    const m = modPow(c, e, n);
    // 提取权限（因为 m = r*4 + permission）
    const permission = Number(m % 4n);
    return permission;
}

// ==================================================

// 页面加载完成后绑定事件
document.addEventListener('DOMContentLoaded', function() {
    const inputEl = document.getElementById('inviteCode');
    const loginBtn = document.getElementById('loginBtn');

    function handleLogin() {
        let rawCode = inputEl.value.trim();
        // 空字符串时，按照需求直接当作Guest处理
        let permission = 3;
        if (rawCode !== "") {
            permission = convertInviteCodeToPermission(rawCode);
        } if (permission === -1) permission = 3; // 签名验证失败时，按照需求直接当作Guest处理
        // 将权限数字存入 sessionStorage (安全传递方式, 仅当前会话有效)
        sessionStorage.setItem('accessPermission', permission);
        // 跳转到 main.html
        window.location.href = 'main.html';
    }

    loginBtn.addEventListener('click', handleLogin);
    // 支持回车键提交
    inputEl.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') handleLogin();
    });
});