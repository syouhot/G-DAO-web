import { useState, useRef, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import { colors } from '../theme/colors';

interface InviteCodeModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit?: (code: string) => void;
  refCode?: string | null;
}

const InviteCodeModal = ({ open, onClose, onSubmit, refCode }: InviteCodeModalProps) => {
  const [inviteCode, setInviteCode] = useState<string[]>(Array(8).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => {
    if (refCode && refCode.length === 8) {
      setInviteCode(refCode.split(''));
    }
  }, [refCode]);
  // 处理输入变化
  const handleInputChange = (index: number, value: string) => {
    // 只允许字母和数字
    const sanitizedValue = value.replace(/[^a-zA-Z0-9]/g, '');
    
    if (sanitizedValue.length > 1) {
      // 如果输入多个字符，只取第一个
      const newCode = [...inviteCode];
      newCode[index] = sanitizedValue[0];
      setInviteCode(newCode);
      
      // 自动聚焦到下一个输入框
      if (index < 7 && inputRefs.current[index + 1]) {
        inputRefs.current[index + 1]?.focus();
      }
    } else {
      const newCode = [...inviteCode];
      newCode[index] = sanitizedValue;
      setInviteCode(newCode);
      
      // 自动聚焦到下一个输入框
      if (sanitizedValue && index < 7 && inputRefs.current[index + 1]) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  // 处理删除键
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !inviteCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // 处理粘贴
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8);
    const newCode = [...inviteCode];
    
    for (let i = 0; i < 8; i++) {
      newCode[i] = pastedText[i] || '';
    }
    
    setInviteCode(newCode);
    
    // 聚焦到最后一个有值的输入框或第一个空输入框
    const nextIndex = Math.min(pastedText.length, 7);
    inputRefs.current[nextIndex]?.focus();
  };

  // 处理提交
  const handleSubmit = () => {
    const code = inviteCode.join('');
    if (code.length === 8) {
      onSubmit?.(code);
    }
  };

  // 重置状态
  useEffect(() => {
    if (!open) {
      setInviteCode(Array(8).fill(''));
    }
  }, [open]);

  if (!open) return null;

  const code = inviteCode.join('');
  const isValid = code.length === 8;

  return (
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(68, 69, 70, 0.6)" // paint_1:0773
        }}
        // 禁止点击背景关闭弹窗，必须绑定邀请码才能关闭
        // onClick={onClose}
      >
      <Box
        sx={{
          maxWidth: "310px",
          width: "80vw",
          backgroundColor: colors.white,
          borderRadius: "14px",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 标题 */}
        <Typography
          sx={{
            fontSize: "16px",
            fontWeight: 600,
            color: "#181F25", // paint_1:0343
            marginBottom: "20px",
            textAlign: "center"
          }}
        >
          绑定邀请码
        </Typography>

        {/* 副标题 */}
        <Typography
          sx={{
            fontSize: "14px",
            color: "#666666", // paint_1:0406
            marginBottom: "20px",
            textAlign: "center"
          }}
        >
          需绑定好友邀请码后进入
        </Typography>

        {/* 输入框组 */}
        <Box
          id="input"
          sx={{
            display: "flex",
            gap: "4px",
            marginBottom: "12px"
          }}
          onPaste={handlePaste}
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <Box
              key={index}
              component="input"
              type="text"
              inputMode="text"
              maxLength={1}
              value={inviteCode[index]}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              ref={(el) => {
                inputRefs.current[index] = el as HTMLInputElement | null;
              }}
              sx={{
                width: "24px",
                height: "24px",
                borderRadius: "4px",
                backgroundColor: "#F1F2F9", // paint_1:0376
                border: "none",
                textAlign: "center",
                fontSize: "16px",
                fontWeight: 600,
                color: colors.textDark, // paint_1:0343
                outline: "none",
                transition: "all 0.2s",
                "&:focus": {
                  backgroundColor: colors.white,
                  border: `1px solid ${colors.primary}`,
                  boxShadow: `0 0 0 2px rgba(46, 124, 208, 0.1)`
                }
              }}
            />
          ))}
        </Box>

        {/* 提示文字 */}
        <Typography
          sx={{
            fontSize: "14px",
            color: "#9098A8", // paint_1:0355
            marginBottom: "25px",
            textAlign: "center"
          }}
        >
          请输入8位字母加数字的邀请码
        </Typography>

        {/* 提交按钮 */}
        <Box
          component="button"
          onClick={handleSubmit}
          disabled={!isValid}
          sx={{
            width: "275px",
            height: "48px",
            borderRadius: "32px",
            backgroundColor: "#5FE7F6", // paint_1:0781
            border: "none",
            color: "#005C66",
            fontSize: "16px",
            fontWeight: 600,
            cursor: isValid ? "pointer" : "not-allowed",
            opacity: isValid ? 1 : 0.5,
            backdropFilter: "blur(54.4px)", // effect_1:0785
            transition: "opacity 0.2s",
            "&:hover": {
              opacity: isValid ? 0.9 : 0.5
            },
            "&:active": {
              opacity: isValid ? 0.8 : 0.5
            }
          }}
        >
          立即绑定
        </Box>
      </Box>
    </Box>
  );
};

export default InviteCodeModal;

