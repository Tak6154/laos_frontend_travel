/**
 * 애플리케이션 설정을 관리하는 모달 컴포넌트입니다.
 * 주요 기능:
 * - 언어 변경 (한국어, 영어, 라오어)
 * - 로그아웃 (API 호출 및 로컬 인증 정보 삭제)
 * - 회원 탈퇴 (API 호출 및 로컬 인증 정보 삭제)
 *
 * 이 컴포넌트는 자체적으로 열림/닫힘 상태를 관리하며,
 * `react-router-dom`의 `useLocation`을 사용하여 현재 경로에 따라 UI를 조건부로 렌더링합니다. (예: 로그인 페이지에서 로그아웃 버튼 숨김)
 * 언어 변경 시 `i18next`와 `localStorage`를 업데이트하고 페이지를 새로고침하여 변경사항을 즉시 적용합니다.
 */
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { IoSettingsSharp, IoClose } from 'react-icons/io5'
import { IoIosLogOut } from 'react-icons/io'
import { FaSpinner } from 'react-icons/fa'
import { MdDeleteForever } from 'react-icons/md'
import { logout, deletedAccount } from '../../services/api'
import { clearAuth } from '../../storage/authStorage'
import { clearPersona, clearMbtiPersona, clearAnswers } from '../../storage/personaStorage'

export default function SettingsModal() {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isLoginPage = location.pathname === '/login'
  const languages = [
    { code: 'ko', label: '한국어' },
    { code: 'en', label: 'English' },
    { code: 'lo', label: 'ລາວ' },
  ]

  const handleLogout = async () => {
    setError(null)
    setLogoutLoading(true)
    try {
      await logout()
      clearAuth()
      clearPersona()
      clearMbtiPersona()
      clearAnswers()
      setIsOpen(false)
      window.location.href = '/login'
    } catch (e) {
      const msg = e instanceof Error ? e.message : t('settings.logoutFailed')
      setError(msg)
    } finally {
      setLogoutLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!window.confirm(t('settings.deleteConfirm'))) {
      return
    }

    setError(null)
    setDeleteLoading(true)
    try {
      await deletedAccount()
      clearAuth()
      clearPersona()
      clearMbtiPersona()
      clearAnswers()
      setIsOpen(false)
      window.location.href = '/login'
    } catch (e) {
      const msg = e instanceof Error ? e.message : t('settings.deleteFailed')
      setError(msg)
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleLanguageChange = (langCode: string) => {
    i18n.changeLanguage(langCode)
    localStorage.setItem('lng', langCode)
    window.location.reload() // 언어 변경 적용을 위해 새로고침
  }

  return (
    <>
      {/* 설정 버튼 */}
      <button
        onClick={() => setIsOpen(true)}
        className="flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-2xl border-2 border-slate-200 bg-white text-slate-700 shadow-lg transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        aria-label={t('settings.openSettings')}
      >
        <IoSettingsSharp className="h-5 w-5" />
      </button>

      {/* 모달 오버레이 */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-20"
          onClick={() => setIsOpen(false)}
        >
          {/* 모달 컨텐츠 */}
          <div
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 닫기 버튼 */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1 transition-colors hover:bg-gray-100"
              aria-label={t('settings.close')}
            >
              <IoClose className="h-6 w-6 text-gray-600" />
            </button>

            {/* 모달 헤더 */}
            <h2 className="mb-6 text-2xl font-bold text-slate-900">{t('settings.title')}</h2>

            {/* 에러 메시지 */}
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* 언어 설정 */}
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-semibold text-slate-700">{t('settings.language')}</h3>
              <div className="flex gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`flex-1 rounded-lg border-2 px-4 py-2 text-sm font-medium transition-colors ${
                      i18n.language === lang.code
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 로그아웃 & 회원탈퇴 (로그인 페이지에서는 숨김) */}
            {!isLoginPage && (
              <div className="space-y-3 border-t pt-4">
                {/* 로그아웃 버튼 */}
                <button
                  onClick={handleLogout}
                  disabled={logoutLoading || deleteLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {logoutLoading ? (
                    <FaSpinner className="h-5 w-5 animate-spin text-gray-600" />
                  ) : (
                    <IoIosLogOut className="h-5 w-5 text-gray-600" />
                  )}
                  <span>{logoutLoading ? t('settings.loggingOut') : t('settings.logout')}</span>
                </button>

                {/* 회원탈퇴 버튼 */}
                <button
                  onClick={handleDeleteAccount}
                  disabled={logoutLoading || deleteLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-red-200 bg-white px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deleteLoading ? (
                    <FaSpinner className="h-5 w-5 animate-spin text-red-600" />
                  ) : (
                    <MdDeleteForever className="h-5 w-5 text-red-600" />
                  )}
                  <span>{deleteLoading ? t('settings.deleting') : t('settings.deleteAccount')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
