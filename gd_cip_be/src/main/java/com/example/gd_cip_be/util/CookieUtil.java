package com.example.gd_cip_be.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

public final class CookieUtil {
  private CookieUtil(){}

	public static String getCookieValue(HttpServletRequest request, String name) {
		Cookie[] cookies = request.getCookies();
		if (cookies == null)
			return null;

		for (Cookie c : cookies) {
			if (name.equals(c.getName()))
				return c.getValue();
		}

		return null;
	}
}
